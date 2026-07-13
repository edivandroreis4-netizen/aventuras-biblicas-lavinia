# Aventuras Bíblicas da Lavínia — versão 1.0.1

Aplicativo educativo infantil com uma experiência original de histórias bíblicas, perguntas, minijogo e recompensas.

## Ajustes da versão 1.0.1

- Retorno imediato ao topo em mudanças de tela, cenas e perguntas.
- Pausa de 3 segundos após a conclusão do minijogo para a criança visualizar todos os animais na arca.
- Modal de confirmação próprio para reiniciar o progresso, compatível com toque, teclado e controle remoto.
- Espaço inferior ampliado no celular para impedir sobreposição com a navegação e a barra gestual.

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

1. Abra a pasta no VS Code.
2. Abra o terminal dentro da pasta.
3. Execute:

```bash
npm start
```

4. Acesse o endereço mostrado no terminal, normalmente:

```text
http://localhost:4173
```

Não é necessário instalar dependências.

## Teste no celular

Com o celular e o computador conectados à mesma rede Wi-Fi, use no navegador do celular o endereço de rede local exibido pelo terminal, por exemplo:

```text
http://192.168.0.10:4173
```

O firewall do computador pode solicitar autorização para permitir o acesso na rede privada.

## Teste na Smart TV

A forma mais estável é publicar o projeto no Vercel e abrir o endereço HTTPS no navegador da TV.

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
aventuras-biblicas-lavinia-v1.0.1/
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
├── server.js
└── package.json
```

## Privacidade infantil

O projeto não possui anúncios, login, chat, compras, localização ou coleta de dados. O progresso fica armazenado localmente no navegador usando `localStorage`.

## Observação sobre a narração

A narração utiliza a API `speechSynthesis` do navegador. A voz e a disponibilidade podem variar entre celular, computador e Smart TV. Todo o conteúdo continua visível e jogável quando a narração não estiver disponível.
