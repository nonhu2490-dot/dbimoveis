# Luciana Moreno — Estrategista de Ciclo Imobiliário (Costa Esmeralda · SC)

Plataforma web construída para **Luciana Moreno** (**CRECI-SC 64580F**), **Estrategista de Ciclo Imobiliário** e consultora para investidores na **Costa Esmeralda** (**Itapema, Porto Belo e Bombinhas — SC**), com banco de dados **Firebase Firestore**, autenticação **Firebase Auth (Google)**, painel administrativo completo em `/admin`, upload direto de mídia para o **Vercel Blob** (até 500 MB) e marca d'água automática no navegador.

---

## 1. Contatos Oficiais Configurados
- **Corretora**: Luciana Moreno · `CRECI-SC 64580F`
- **Posicionamento**: Estrategista de Ciclo Imobiliário · *“Fundação é onde nasce a margem”*
- **Instagram**: `@lucianamorenoimoveis`
- **WhatsApp / Telefone (Atendimento 24h)**: `(47) 99286-6652` (`https://wa.me/5547992866652`)
- **E-mail**: `luciananerismoreno@gmail.com`
- **Atuação**: Costa Esmeralda · Itapema (Meia Praia), Porto Belo & Bombinhas — SC

---

## 2. Variáveis de Ambiente na Vercel
- `ADMIN_EMAIL`: e-mail de login do painel administrativo (padrão `admin@x.com`).
- `ADMIN_SENHA`: senha do painel administrativo validada no servidor via `/api/admin-login`.
- `ADMIN_SESSION_SECRET`: segredo aleatório opcional para assinar tokens de sessão.
- `BLOB_READ_WRITE_TOKEN`: gerada ao conectar um **Vercel Blob Store** ao projeto.
- `GEMINI_API_KEY`: opcional, habilita sugestões automáticas de descrição em `/api/ai-analyze`.
- `ADMIN_EMAILS`: opcional, lista de e-mails Google adicionais autorizados.
- `APP_URL`: URL pública do site para `sitemap.xml` e `robots.txt`.

---

## 3. Como entrar no Painel Admin (`/admin`)
1. Acesse `/admin` ou clique em **Painel Admin** no rodapé.
2. Informe o **Login / E-mail** (`admin@x.com` ou `ADMIN_EMAIL`) e a senha configurada em `ADMIN_SENHA`.
3. Para gravar alterações no Firestore e ver leads protegidos, conecte a conta Google autorizada (adicione o domínio `.vercel.app` em **Firebase Console → Authentication → Settings → Authorized domains**).

---

## 4. Instalação e Build
```bash
npm install
npm run dev
npm run build
```
