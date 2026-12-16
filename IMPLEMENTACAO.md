# Passo a Passo de Implementação — TF Life (Sistema de Vendas)

Guia completo para implantar, configurar e publicar a loja virtual PWA, o painel administrativo e o backend no Google Sheets/Apps Script.

---

## Passo 1: Preparar os Arquivos do Projeto

1. Tenha os arquivos do projeto na pasta local (ou extraídos do pacote enviado).
2. Confira os arquivos principais incluídos:
   - **Backend (API):** `Code.gs`
   - **Loja Virtual (PWA):** `index.html`, `manifest.webmanifest` e `sw.js`
   - **Painel Administrativo:** `admin.html`
   - **Ícones e Identidade Visual (`img/`):** `img/icon-192.png`, `img/icon-512.png`, `img/icon-maskable-192.png`, `img/icon-maskable-512.png`, `img/apple-touch-icon.png`, `img/favicon.png`, `img/logo.png`, `img/logo-branca.png`, `img/logo-branca.svg`, `img/hero-leaf.png` e `img/og-image.jpg`
   - **Domínio:** `CNAME`

---

## Passo 2: Criar a Planilha no Google Sheets (Banco de Dados)

1. Acesse o [Google Sheets](https://sheets.google.com) e crie uma nova planilha (ex.: `TF Life – Loja (dados)`).
2. As abas **`Pedidos`**, **`Clientes`** e **`Cupons`** são criadas automaticamente pelo sistema no primeiro uso (`garantirAbaPedidos`, `garantirAbaClientes` e `garantirAbaCupons`).
3. Crie manualmente as **4 abas base** abaixo, respeitando exatamente os nomes das abas e os cabeçalhos na **linha 1**:

### 1. Aba `Produtos`
| A | B | C | D | E | F | G | H | I | J | K | L | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `id` | `nome` | `categoria` | `descricao` | `descricao_completa` | `preco` | `estoque` | `etiqueta` | `ativo` | `imagem` | `cores` | `tamanhos` | `variacoes` |

### 2. Aba `Categorias`
| A | B | C |
|---|---|---|
| `nome` | `ordem` | `ativa` |

### 3. Aba `Configuracoes`
| A | B |
|---|---|
| `chave` | `valor` |

Adicione as duas linhas iniciais abaixo a partir da linha 2:
- `whatsapp` | `5582999999999` *(use `55` + DDD + número, somente dígitos)*
- `faixa` | `Pagamento por Pix ou cartão|Quentinhas feitas no dia|Entrega local`

### 4. Aba `Usuarios`
| A | B | C | D | E |
|---|---|---|---|---|
| `usuario` | `nome` | `senha_hash` | `ativo` | `trocar_senha` |

- Para o primeiro acesso, adicione um usuário na linha 2 (ex.: `admin` | `Administrador` | `<hash SHA-256>` | `TRUE` | `TRUE`).
- O valor de `senha_hash` é gerado pela função `hash(usuario, senha)` presente no `Code.gs`.

---

## Passo 3: Implantar o Backend no Google Apps Script

1. Na planilha criada, acesse o menu **Extensões > Apps Script**.
2. Apague o conteúdo padrão do editor e cole todo o código do arquivo `Code.gs`.
3. Salve o projeto (`Ctrl + S`).
4. No canto superior direito, clique em **Implantar > Nova implantação** *(ou **Gerenciar implantações > Editar (lápis) > Nova versão**, caso já exista uma implantação)*:
   - **Tipo:** App da Web
   - **Executar como:** `Eu` (sua conta Google)
   - **Quem tem acesso:** `Qualquer pessoa`
5. Clique em **Implantar**, autorize as permissões solicitadas pela conta Google (Planilhas e Drive) e **copie a URL gerada** (terminada em `/exec`).
6. **Ativar manutenção e aquecimento de cache:**
   - Na barra superior do editor do Apps Script, selecione a função **`instalarGatilhos`** e clique em **Executar**.
   - Autorize caso seja solicitado pela primeira vez.
   - Esse gatilho executa a cada 5 minutos para remover fotos antigas do Drive em segundo plano (`processarFilaDrive`) e manter o cache da loja aquecido (`lojaTexto`).

---

## Passo 4: Conectar o Frontend à URL `/exec`

> Se o projeto já estiver apontando para a sua URL `/exec` definitiva, pule este passo. Caso seja uma implantação nova em outra planilha/conta Google, atualize a constante `API`:

1. Abra `index.html` (linha `2959`) e substitua o valor de `var API = "..."` pela nova URL `/exec`.
2. Abra `admin.html` (linha `759`) e substitua o valor de `var API = "..."` pela mesma URL `/exec`.

---

## Passo 5: Publicar o Site e o PWA (GitHub Pages / HTTPS)

O PWA (`sw.js` e `manifest.webmanifest`) exige conexão **HTTPS** para funcionar e permitir a instalação do aplicativo.

1. Crie ou acesse o repositório no GitHub e envie os arquivos do projeto.
2. No repositório do GitHub, acesse **Settings > Pages**:
   - Em **Build and deployment**, selecione **Deploy from a branch**.
   - Escolha a branch `main` e a pasta `/ (root)` e clique em **Save**.
3. *(Opcional — Domínio próprio)*:
   - Edite o arquivo `CNAME` com o domínio desejado (atualmente `tflife.provacanoa.tech`).
   - Configure o DNS do domínio apontando para o GitHub Pages e ative a opção **Enforce HTTPS**.

---

## Passo 6: Configuração Inicial e Testes Finais

1. **Acessar o Painel Administrativo:**
   - Acesse `https://<seu-dominio>/admin.html` e faça login com o usuário criado na aba `Usuarios`.
   - Caso `trocar_senha` esteja como `TRUE`, defina a senha definitiva no primeiro acesso.
2. **Configurar a Loja:**
   - Em **Configurações**, confirme o número oficial do **WhatsApp** (`55 + DDD + número`) e os avisos da faixa superior.
   - Cadastre **Categorias**, **Produtos** (com fotos, variações, cores e tamanhos) e **Cupons** de desconto.
3. **Checklist de Validação na Loja (`index.html`):**
   - [ ] Catálogo e filtros de categoria carregando normalmente.
   - [ ] Adição de produto ao carrinho, aplicação de cupom e cálculo do total.
   - [ ] Finalização do pedido abrindo o WhatsApp com o **número do pedido** e a **solicitação de aprovação** conforme a forma de pagamento (Pix, Dinheiro ou Cartão).
   - [ ] Gravação automática do pedido na aba `Pedidos` e atualização de estoque na aba `Produtos`.
   - [ ] Cadastro/reconhecimento do cliente, dispositivo e múltiplos endereços na aba `Clientes`.
   - [ ] Exibição do card de instalação do PWA no navegador (e ocultação automática quando já instalado).
