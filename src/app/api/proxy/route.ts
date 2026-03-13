import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get('url');
  const noInject = request.nextUrl.searchParams.get('noInject') === 'true';

  if (!url) {
    return new NextResponse('URL is required', { status: 400 });
  }

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch website: ${response.statusText}`);
    }

    let html = await response.text();

    // Inject <base> tag to handle relative URLs correctly
    const baseUrl = new URL(url).origin;
    const baseTag = `<base href="${baseUrl}/">`;
    
    if (html.toLowerCase().includes('<head>')) {
      html = html.replace(/<head>/i, `<head>\n    ${baseTag}`);
    } else if (html.toLowerCase().includes('<html>')) {
      html = html.replace(/<html>/i, `<html>\n    ${baseTag}`);
    } else {
      html = baseTag + html;
    }

    // Inject communication script
    const script = `
      <script>
        function detectFonts() {
          const fonts = new Set();
          const elements = document.querySelectorAll('*');
          for (let i = 0; i < elements.length && i < 1000; i++) {
            const family = window.getComputedStyle(elements[i]).fontFamily;
            if (family) {
              family.split(',').forEach(f => fonts.add(f.trim().replace(/['"]/g, '')));
            }
          }
          return Array.from(fonts);
        }

        window.addEventListener('message', (event) => {
          if (event.data.type === 'UPDATE_FONT') {
            const { fontFamily, fontWeight, fontSize, lineHeight, letterSpacing, color } = event.data.payload;
            
            // Inject Google Font link
            const linkId = 'font-preview-link';
            let link = document.getElementById(linkId);
            if (!link) {
              link = document.createElement('link');
              link.id = linkId;
              link.rel = 'stylesheet';
              document.head.appendChild(link);
            }
            link.href = 'https://fonts.googleapis.com/css2?family=' + fontFamily.replace(/ /g, '+') + ':wght@100;200;300;400;500;600;700;800;900&display=swap';

            // Apply styles to all elements that might have text
            const styleId = 'font-preview-style';
            let style = document.getElementById(styleId);
            if (!style) {
              style = document.createElement('style');
              style.id = styleId;
              document.head.appendChild(style);
            }
            style.textContent = \`
              * { 
                font-family: "\${fontFamily}", sans-serif !important; 
              }
              body {
                \${fontSize ? \`font-size: \${fontSize} !important;\` : ''}
                \${lineHeight ? \`line-height: \${lineHeight} !important;\` : ''}
                \${letterSpacing ? \`letter-spacing: \${letterSpacing} !important;\` : ''}
              }
            \`;
          }
        });
        
        // Notify parent that we are ready and send detected fonts
        window.parent.postMessage({ 
          type: 'PROXY_READY', 
          payload: { detectedFonts: detectFonts() } 
        }, '*');
      </script>
    `;

    if (!noInject) {
      html = html.replace('</body>', `${script}</body>`);
    }

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Security-Policy': "frame-ancestors *",
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new NextResponse(`Error proxying website: ${message}`, { status: 500 });
  }
}
