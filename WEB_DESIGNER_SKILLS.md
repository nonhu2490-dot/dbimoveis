# WEB_DESIGNER_SKILLS.md — Catálogo de Recursos Visuais e Movimento

Este documento registra todas as bibliotecas, padrões visuais e efeitos de movimento aplicados na plataforma **D.BLANK IMÓVEIS**, mantendo tema 100% claro, acessibilidade e performance.

| Efeito / Recurso | Biblioteca / Tecnologia | Onde Entra | Dependência | Licença | Fallback Mobile / Reduced Motion |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Smooth Scroll Cinematográfico | `lenis` (`^1.x`) + `gsap` ticker | Rolagem global do portal público | `lenis`, `gsap` | MIT | Desabilitado automaticamente no `/admin` e quando `prefers-reduced-motion: reduce`; rolagem nativa no toque. |
| Coreografia e Revelação por Máscara | `gsap` + `ScrollTrigger` | Preloader, Hero staggered, cortina de mídia (`.gsap-curtain`), cards do acervo e assessoria em cascata | `gsap` | Standard GSAP License (gratuito para sites públicos) | Conteúdo 100% visível sem animação quando `prefers-reduced-motion: reduce`. |
| Slideshow Ken Burns & Cortina Hero | CSS Keyframes + React (`HeroSlideshow.tsx`) | Fundo do Hero alternando automaticamente entre fotos de teste (Franca/SP) e fotos reais dos imóveis cadastrados | Nativo | MIT | Transições instantâneas e sem movimento em `prefers-reduced-motion: reduce`; controles táteis em dispositivos móveis. |
| Marquee Editorial Contínuo | CSS Keyframes (`animate-marquee`) | Faixa arquitetônica clara abaixo do Hero com pausa automática ao passar o mouse | Nativo | MIT | Texto estático sem movimento em `prefers-reduced-motion: reduce`. |
| Concierge Digital Humanizada | Componente React + Avatar Fotográfico (`FloatingWidgets.tsx`) | Atendimento rápido com nome **Helena** e foto humanizada no canto inferior esquerdo | Nativo | MIT | Oculto dentro de `/admin`; responsivo com barra fixa no mobile em páginas de imóvel. |
| Intro Realista 6s (Logo Livre) | `gsap` Timeline GPU (`transform`, `opacity`, `clip-path`) + Ken Burns | Abertura de 6 segundos com logo exclusiva transparente sem moldura/círculo/quadrado, feixe de luz e cenários de Franca/SP | `gsap` | MIT | Pula imediatamente para o Hero quando `prefers-reduced-motion: reduce`; botão "Pular abertura" e fallback de segurança em 6.4s para nunca travar. |
| Textura Algorítmica Arquitetônica | HTML5 Canvas / SVG Pattern (`algorithmic-art` + `canvas-design`) | Prévia visual de marca d'água e texturas sutis | Nativo | MIT | Pattern CSS estático sem custo de GPU. |
| Marca D'Água Automática Canvas | HTML5 Canvas 2D (`watermarkEngine.ts`) | Upload e reprocessamento de fotos em Imóveis e Empreendimentos | Nativo | MIT | Processa diretamente no navegador removendo EXIF e preservando o original intacto. |
| Visita Virtual 360° & 3D | `three` (`Three.js`) | Modal de Visita Virtual (`/imovel/[slug]`) para fotos panorâmicas 360° e modelos `.glb/.gltf` | `three` | MIT | Quando não há material 360°/3D, abre Tour Fotográfico por ambiente; sem material, botão oculto. |
| Cursor Magnético Discreto | CSS + `pointer: fine` + `requestAnimationFrame` (`MagneticCursor.tsx`) | Cards de imóveis, destaque editorial, empreendimentos e regiões no desktop | Nativo | MIT | Desabilitado automaticamente em telas touch e `prefers-reduced-motion: reduce`. |
| Micro-interações UI | Tailwind CSS + `motion` | Drawers, modais, lightbox, concierge Helena | `motion` | MIT | Transições instantâneas (`0.01ms`) em `prefers-reduced-motion`. |
