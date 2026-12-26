# Conveniência Digital

Atividade Final de Desenvolvimento Web Back-End — UEPB, Campus V
Prof. Dr. Gabriel de Sá

## Tema

Uma pequena conveniência controla produtos, preços, estoque e validade em cadernos de papel. Isso causa erros de anotação, demora para consultar preços e produtos que vencem sem ninguém perceber. Este sistema passa o controle para uma API, com uma tela simples para uso no balcão.

## Integrantes

- Eduardo Félix de Lima Neto
- Joaquim Bezerra Neto
- Pedro Henrique da Silva Gelli
- Thayná Bezerra Lucena
- Thierry Henry G. de Oliveira

## Como rodar

É preciso ter o Node.js 18 ou mais novo.

```bash
npm install
node index.js
```

- API: `http://localhost:3000`
- Tela da loja: `http://localhost:3000` no navegador (entre com um usuário de `data/usuarios.json`)

## Campos da mercadoria

| Campo | Tipo | Regra |
|---|---|---|
| `id` | número | gerado automaticamente |
| `nome` | texto | obrigatório |
| `preco` | número | maior que zero |
| `categoria` (tema) | texto | obrigatório |
| `estoque` (tema) | inteiro | zero ou maior |
| `dataValidade` (tema) | texto `AAAA-MM-DD` | data real e não vencida |

## Rotas e middlewares

Globais, em todas as rotas: `cors`, log (projeto, horário, método e rota) e `express.json`.

| Rota | Middlewares | Sucesso | Erros |
|---|---|---|---|
| `GET /mercadorias` | `verificarArquivo` | 200 | 500 |
| `GET /mercadorias/:id` | `validarId` | 200 | 400, 404 |
| `POST /mercadorias` | `validarMercadoria`, `validarValidade` | 201 | 400 |
| `PUT /mercadorias/:id` | `validarId`, `validarMercadoria`, `validarValidade` | 200 | 400, 404 |
| `DELETE /mercadorias/:id` | `validarId` | 204 | 400, 404 |
| `POST /usuarios` | `validarUsuario` | 201 | 400, 409 |
| `POST /login` | `validarLogin` | 200 | 400, 401 |

**Regra de negócio do tema (`validarValidade`):** a loja não registra produto vencido.

## Exemplo de cadastro

```json
{
  "nome": "Suco de Uva 1L",
  "preco": 8.9,
  "categoria": "Bebidas",
  "estoque": 12,
  "dataValidade": "2027-12-31"
}
```

## Prints dos testes

As capturas ficam na pasta `prints/`. A coleção `testes/colecao.json` (formato Postman) tem as requisições prontas, numeradas na ordem de execução. A requisição 01 responde 201 quando o e-mail dela ainda não está em `usuarios.json`; se já estiver, responde 409.

## Observação

Projeto de estudo: as senhas ficam em texto puro no JSON. Use apenas senhas de teste.
