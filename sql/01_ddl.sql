DROP TABLE IF EXISTS pagamentos CASCADE;
DROP TABLE IF EXISTS entregas CASCADE;
DROP TABLE IF EXISTS itens_pedido CASCADE;
DROP TABLE IF EXISTS pedidos CASCADE;
DROP TABLE IF EXISTS cardapio CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;
DROP TABLE IF EXISTS enderecos CASCADE;
DROP TABLE IF EXISTS entregadores CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;

DROP TYPE IF EXISTS status_pedido;
DROP TYPE IF EXISTS status_entrega;
DROP TYPE IF EXISTS forma_pagamento;

CREATE TYPE status_pedido AS ENUM (
    'aberto',
    'em_preparo',
    'saiu_para_entrega',
    'finalizado',
    'cancelado'
);

CREATE TYPE status_entrega AS ENUM ('pendente', 'em_transito', 'entregue');

CREATE TYPE forma_pagamento AS ENUM ('dinheiro', 'pix', 'credito', 'debito');

CREATE TABLE clientes (
    codigo_cliente int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(100) NOT NULL,
    telefone varchar(20)
);

CREATE TABLE enderecos (
    codigo_endereco int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id int NOT NULL,
    cep varchar(10),
    rua varchar(100),
    numero varchar(10),
    bairro varchar(50),
    cidade varchar(50),
    CONSTRAINT fk_enderecos_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes (codigo_cliente) ON DELETE CASCADE
);

CREATE TABLE entregadores (
    codigo_entregador int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(100) NOT NULL,
    telefone varchar(20),
    ativo boolean NOT NULL DEFAULT true
);

CREATE TABLE categorias (
    id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome varchar(50) NOT NULL,
    CONSTRAINT uq_categorias_nome UNIQUE (nome)
);

CREATE TABLE cardapio (
    codigo_item int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    categoria_id int NOT NULL,
    nome_prato varchar(100) NOT NULL,
    descricao varchar(255),
    preco decimal(10,2) NOT NULL,
    disponivel boolean NOT NULL DEFAULT true,
    CONSTRAINT fk_cardapio_categoria FOREIGN KEY (categoria_id)
        REFERENCES categorias (id) ON DELETE RESTRICT,
    CONSTRAINT uq_cardapio_categoria_nome UNIQUE (categoria_id, nome_prato),
    CONSTRAINT ck_cardapio_preco CHECK (preco >= 0)
);

CREATE TABLE pedidos (
    codigo_pedido int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cliente_id int NOT NULL,
    endereco_id int NOT NULL,
    data timestamp NOT NULL DEFAULT now(),
    status status_pedido NOT NULL DEFAULT 'aberto',
    valor_total decimal(10,2) NOT NULL DEFAULT 0,
    observacao varchar(255),
    CONSTRAINT fk_pedidos_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes (codigo_cliente) ON DELETE RESTRICT,
    CONSTRAINT fk_pedidos_endereco FOREIGN KEY (endereco_id)
        REFERENCES enderecos (codigo_endereco) ON DELETE RESTRICT,
    CONSTRAINT ck_pedidos_valor_total CHECK (valor_total >= 0)
);

CREATE TABLE itens_pedido (
    id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pedido_id int NOT NULL,
    item_id int NOT NULL,
    quantidade int NOT NULL,
    preco_unitario decimal(10,2) NOT NULL,
    CONSTRAINT fk_itens_pedido_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (codigo_pedido) ON DELETE CASCADE,
    CONSTRAINT fk_itens_pedido_cardapio FOREIGN KEY (item_id)
        REFERENCES cardapio (codigo_item) ON DELETE RESTRICT,
    CONSTRAINT uq_itens_pedido_pedido_item UNIQUE (pedido_id, item_id),
    CONSTRAINT ck_itens_pedido_quantidade CHECK (quantidade > 0),
    CONSTRAINT ck_itens_pedido_preco CHECK (preco_unitario >= 0)
);

CREATE TABLE entregas (
    id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pedido_id int NOT NULL,
    entregador_id int NOT NULL,
    status status_entrega NOT NULL DEFAULT 'pendente',
    data_saida timestamp,
    data_entrega timestamp,
    CONSTRAINT fk_entregas_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (codigo_pedido) ON DELETE CASCADE,
    CONSTRAINT fk_entregas_entregador FOREIGN KEY (entregador_id)
        REFERENCES entregadores (codigo_entregador) ON DELETE RESTRICT,
    CONSTRAINT uq_entregas_pedido UNIQUE (pedido_id),
    CONSTRAINT ck_entregas_datas CHECK (
        data_saida IS NULL OR data_entrega IS NULL OR data_entrega >= data_saida
    )
);

CREATE TABLE pagamentos (
    id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pedido_id int NOT NULL,
    forma_pagamento forma_pagamento NOT NULL,
    valor decimal(10,2) NOT NULL,
    data_pagamento timestamp NOT NULL DEFAULT now(),
    CONSTRAINT fk_pagamentos_pedido FOREIGN KEY (pedido_id)
        REFERENCES pedidos (codigo_pedido) ON DELETE CASCADE,
    CONSTRAINT uq_pagamentos_pedido UNIQUE (pedido_id),
    CONSTRAINT ck_pagamentos_valor CHECK (valor >= 0)
);

ALTER TABLE clientes ADD COLUMN email varchar(100);
ALTER TABLE clientes ADD CONSTRAINT uq_clientes_email UNIQUE (email);

CREATE INDEX idx_pedidos_cliente_id ON pedidos (cliente_id);
CREATE INDEX idx_itens_pedido_pedido_id ON itens_pedido (pedido_id);
CREATE INDEX idx_cardapio_categoria_id ON cardapio (categoria_id);
