# Brasa Training Club — Landing page

Landing page de página única para a **Brasa Training Club**, academia de força em Pinheiros, São Paulo: musculação orientada, treino em turmas pequenas e avaliação física, com agendamento de aula experimental pelo WhatsApp.

## Estrutura

```
index.html      # Marcação e conteúdo da página
css/styles.css  # Estilos (mobile first)
js/main.js      # Abertura, menu mobile, interações e formulário → WhatsApp
media/          # Vídeo da abertura (chama que vira a logo)
```

HTML, CSS e JavaScript puros — sem build, sem dependências.

## Como rodar

Abra `index.html` no navegador, ou sirva a pasta localmente:

```bash
npx serve .
# ou
python -m http.server 8000
```

## Configuração

- **WhatsApp:** defina o número em `js/main.js`, na constante `WHATSAPP_NUMBER`, só com dígitos e com o DDI (ex.: `5511999999999`). Enquanto estiver vazia, o formulário abre o WhatsApp sem destinatário.
- **Imagens:** as fotos vêm do Unsplash e o vídeo do hero do Mixkit, como material provisório. Substitua por fotos reais da academia antes de publicar.
- **Fontes:** Barlow e Barlow Condensed via Google Fonts.

## Publicação

Por ser um site estático, pode ser publicado direto no GitHub Pages (Settings → Pages → branch `main`, pasta `/`), Vercel ou Netlify.
