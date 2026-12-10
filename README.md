# D.BLANK IMÓVEIS — Plataforma Imobiliária de Alto Padrão e Fazendas

Plataforma web construída para **Denize Blank Guasti** (**CRECI/SP 312206-F**), focada em imóveis de alto padrão e fazendas em **Franca e Região (SP)**, com banco de dados **Firebase Firestore**, autenticação **Firebase Auth (Google)**, painel administrativo completo em `/admin`, upload direto de mídia para o **Vercel Blob** (até 500 MB sem erro 413) e engine automática de marca d'água no navegador.

---

## 1. Pré-requisitos e Banco Firebase (Auto-Configurado)

O projeto Firebase dedicado e o banco Firestore já estão configurados automaticamente no arquivo `firebase-applet-config.json` e protegidos pelas regras em `firestore.rules`.

### Autorizar o domínio da Vercel no Login Admin
Ao publicar na Vercel pela primeira vez (ex.: `https://seu-projeto.vercel.app`), adicione esse domínio na lista de domínios autorizados do Firebase Auth para que o login com Google funcione no painel:
1. Acesse o **Firebase Console** do projeto configurado em `firebase-applet-config.json`.
2. Vá em **Authentication → Settings → Authorized domains**.
3. Clique em **Add domain** e informe o domínio da Vercel (ex.: `seu-projeto.vercel.app` ou seu domínio próprio).

---

## 2. Variáveis de Ambiente na Vercel

As chaves públicas do Firebase já vêm lidas automaticamente de `firebase-applet-config.json` (com suporte opcional a sobrescrita via `VITE_FIREBASE_*`).

### Variáveis de Autenticação e Mídia na Vercel:
- `ADMIN_EMAIL`: e-mail de login do painel administrativo (padrão `admin@x.com`).
- `ADMIN_SENHA`: senha do painel administrativo validada no servidor via `/api/admin-login` (nunca grave senhas literais no código).
- `ADMIN_SESSION_SECRET`: segredo aleatório opcional para assinar tokens de sessão (recomendado em produção na Vercel).
- `BLOB_READ_WRITE_TOKEN`: gerada automaticamente ao conectar um **Vercel Blob Store** ao seu projeto no painel da Vercel (**Storage → Create Database → Blob → Connect Project**). Sem ela, fotos e vídeos grandes não poderão ser enviados ao armazenamento Blob.

### Variáveis opcionais:
- `GEMINI_API_KEY`: habilita sugestões automáticas de descrição e classificação de ambientes nas fotos pelo servidor (`/api/ai-analyze`). Sem ela, o cadastro manual funciona normalmente.
- `ADMIN_EMAILS`: lista separada por vírgula de e-mails Google adicionais autorizados nas rotas `/api/*` (além da gestão direta pela aba **Configurações → Administradores Autorizados**).
- `APP_URL`: URL pública do site para `sitemap.xml` e `robots.txt`.

*(Nunca exponha valores reais de tokens, senhas ou chaves no código-fonte ou no navegador.)*

---

## 3. Como entrar no Painel Admin (`/admin`)

1. Acesse `https://seu-dominio/admin` ou clique no link discreto **Painel Admin** no rodapé.
2. Informe o **Login / E-mail** (`admin@x.com` ou o definido em `ADMIN_EMAIL`) e a **Senha** definida em `ADMIN_SENHA` na Vercel (em ambiente recém-aberto sem `ADMIN_SENHA`, a tela oferece o fluxo único de primeiro acesso para definir a senha com hash `scrypt` no servidor).
3. Para gravar alterações no banco Firebase Firestore e visualizar leads protegidos, conecte também a conta Google autorizada clicando em **Conectar Firestore (Google)** (lembre-se de autorizar o domínio `.vercel.app` em **Firebase Console → Authentication → Settings → Authorized domains**).

---

## 4. Como configurar a Logo Transparente e Marca D'Água

1. No Painel Admin, abra **Configurações & Marca**.
2. Clique em **Enviar Logo PNG / WebP** e selecione o arquivo com fundo transparente.
3. Confira a prévia sobre o fundo xadrez (checkerboard). Se a imagem não possuir transparência real no canal alfa, o sistema exibe um aviso automático.
4. Ajuste posição, opacidade (12%–35%), tamanho (10%–20%) e sombra discreta observando a simulação ao vivo.
5. Ao enviar novas fotos em **Imóveis & Fazendas** ou **Empreendimentos**, o navegador remove metadados EXIF/GPS, aplica a marca d'água na versão pública e preserva a foto original separada no Blob.
6. Você pode ligar/desligar a marca por imóvel ou por foto individual, ou usar **Reaplicar nas fotos existentes** para atualizar todo o acervo a partir dos originais preservados.

---

## 5. Como cadastrar e publicar o primeiro Imóvel ou Fazenda

1. Em `/admin`, acesse **Imóveis & Fazendas → Novo Imóvel / Fazenda**.
2. Preencha título, código, finalidade, categoria (urbana ou rural: `Fazenda`, `Sítio`, `Chácara` com campos de hectares, alqueires, sede, benfeitorias, água e acesso).
3. Suba fotos e, se desejar, um vídeo real (MP4/MOV/WebM até 500 MB enviado diretamente ao Blob com barra de progresso).
4. Altere o status para **Publicado** e salve. O imóvel aparece imediatamente no site público, busca e filtros sem necessidade de novo deploy.

---

## 6. Instalação e Execução Local

```bash
npm install
npm run dev
```

Build de produção:

```bash
npm run build
```
