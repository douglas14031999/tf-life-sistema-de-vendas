# Passo a Passo de Implementação — TF Life (Sistema de Vendas)

Guia completo para implantar, configurar e publicar a loja virtual PWA, o painel administrativo e o backend no Google Sheets/Apps Script.

---

## Passo 1: Preparar os Arquivos do Projeto

1. Tenha os arquivos do projeto na pasta local (ou extraídos do pacote enviado).
2. Confira os arquivos principais incluídos:
   - **Backend (API):** `Code.gs`
   - **Configuração da API:** `config.js`
   - **Loja Virtual (PWA):** `index.html`, `manifest.webmanifest` e `sw.js`
   - **Painel Administrativo:** `admin.html`
   - **Ícones e Identidade Visual (`img/`):** `img/icon-192.png`, `img/icon-512.png`, `img/icon-maskable-192.png`, `img/icon-maskable-512.png`, `img/apple-touch-icon.png`, `img/favicon.png`, `img/logo.png`, `img/logo-branca.png`, `img/logo-branca.svg`, `img/hero-leaf.png` e `img/og-image.jpg`
   - **Domínio:** `CNAME`

---

## Passo 2: Criar a Planilha em Branco no Google Sheets

1. Acesse o [Google Sheets](https://sheets.google.com) e crie uma **nova planilha em branco** (ex.: `TF Life – Loja (dados)`).
2. **Não é necessário criar nenhuma aba ou cabeçalho manualmente.** Todas as 7 abas (`Produtos`, `Categorias`, `Configuracoes`, `Usuarios`, `Pedidos`, `Clientes` e `Cupons`), formatações, categoria inicial, configurações e o usuário administrador padrão são criados **automaticamente** pelo `Code.gs` ao executar `instalarGatilhos()` (ou `configurarPlanilha()`), ou automaticamente na primeira requisição à API.

> **Acesso inicial gerado automaticamente no Painel Admin:**
> - **Usuário:** `admin`
> - **Senha temporária:** `tflife123` *(o sistema exigirá a troca para uma senha definitiva no primeiro login)*.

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

> Se o projeto já estiver apontando para a sua URL `/exec` definitiva, pule este passo. Caso seja uma implantação nova em outra planilha/conta Google:

1. Abra o arquivo **`config.js`** na raiz do projeto (arquivo de 5 linhas).
2. Substitua o valor de `API: "..."` pela nova URL `/exec` e salve. Tanto a loja (`index.html`) quanto o painel administrativo (`admin.html`) passam a usar o novo endereço automaticamente.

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
