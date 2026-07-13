# Aventuras Bíblicas da Lavínia — versão 1.0.2

Aplicativo educativo infantil com uma experiência original de histórias bíblicas, perguntas, minijogo e recompensas.

## Ajustes da versão 1.0.2

- Publicação corrigida para funcionar como site estático na Vercel.
- Remoção do servidor Node.js que causava a mensagem `Arquivo não encontrado` em produção.
- Remoção do script `npm start`, que fazia a Vercel interpretar o projeto como aplicação Node.js.
- Inclusão de `vercel.json` com cabeçalhos adequados para o Service Worker e o manifesto PWA.
- Cache do PWA atualizado para `aventuras-lavinia-v1.0.2`.
- Mantidas todas as correções e funcionalidades da versão 1.0.1.

## Conteúdo da versão

- História da Arca de Noé em cinco cenas.
- Narração com a voz disponível no dispositivo.
- Três perguntas educativas.
- Minijogo para colocar os animais na arca.
- Medalha da Obediência e adesivo do arco-íris.
- Álbum de recompensas.
- Área dos responsáveis protegida por pergunta matemática.
- Progresso salvo no próprio aparelho.
- PWA com funcionamento offline após o primeiro carregamento.
- Layout para celular, tablet, computador e Smart TV.
- Navegação por toque, mouse, teclado e controle remoto com setas + OK/Enter.
- Rodapé com a foto e a assinatura de Edivandro Lima.

## Como abrir no computador

### Opção recomendada no VS Code

1. Abra a pasta no VS Code.
2. Instale ou utilize a extensão **Live Server**.
3. Clique com o botão direito em `index.html`.
4. Selecione **Open with Live Server**.

O projeto deve ser servido por `http://localhost` para que o Service Worker funcione. Abrir o arquivo diretamente com `file://` não ativa os recursos offline.

## Publicação na Vercel

O projeto é um site estático. Use estas configurações:

- **Framework Preset:** `Other`
- **Root Directory:** `./`
- **Build Command:** vazio
- **Output Directory:** vazio
- **Install Command:** vazio

A Vercel publica diretamente o `index.html`, as pastas `css`, `js`, `assets`, o manifesto e o Service Worker.

## Teste na Smart TV

A forma mais estável é publicar o projeto na Vercel e abrir o endereço HTTPS no navegador da TV.

A interface para TV possui:

- fontes e botões maiores em telas a partir de 1280 px;
- margens de segurança para visualização à distância;
- foco amarelo de alto contraste;
- navegação por setas direcionais;
- seleção com o botão OK/Enter;
- retorno com Escape, Backspace ou tecla de voltar reconhecida pelo navegador.

A instalação como PWA depende dos recursos disponíveis no sistema da televisão. Mesmo sem instalação, o aplicativo pode ser usado pelo navegador.

## Controles

| Ação | Celular/PC | Smart TV/teclado |
|---|---|---|
| Mover | Toque ou mouse | Setas direcionais |
| Selecionar | Toque ou clique | OK / Enter |
| Voltar | Botão na tela | Voltar / Escape / Backspace |
| Repetir narração | Botão “Ouvir” | Foco no botão + OK |

## Arquitetura

```text
aventuras-biblicas-lavinia-v1.0.2/
├── assets/
│   ├── icons/
│   ├── images/
│   └── story/
├── css/
│   ├── base.css
│   ├── components.css
│   └── responsive.css
├── js/
│   └── app.js
├── index.html
├── manifest.webmanifest
├── service-worker.js
├── vercel.json
└── package.json
```

## Privacidade infantil

O projeto não possui anúncios, login, chat, compras, localização ou coleta de dados. O progresso fica armazenado localmente no navegador usando `localStorage`.

## Observação sobre a narração

A narração utiliza a API `speechSynthesis` do navegador. A voz e a disponibilidade podem variar entre celular, computador e Smart TV. Todo o conteúdo continua visível e jogável quando a narração não estiver disponível.
