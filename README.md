# salahjai.com

Static, animated, Arabic-first portfolio. HTML, CSS and vanilla JavaScript: no framework, no build step, no external requests.

```
index.html        content
css/style.css     design tokens, layout, scroll-driven motion
js/heat.js        heatmap band above the paper
js/main.js        nav, attention sentence, case study, course filter, contact
assets/           portrait, project screenshots, fonts, icons
```

Run locally: `python -m http.server 8000`, then open http://localhost:8000

## Deploy

- **Netlify:** import the repo, leave the build command empty, publish directory `.`, then add `salahjai.com` under Domain management.
- **GitHub Pages:** Settings > Pages > Deploy from a branch > `main` / root, then set the custom domain.

Use the DNS records the chosen platform shows. Leave MX records alone if the domain has email.
