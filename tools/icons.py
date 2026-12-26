from playwright.sync_api import sync_playwright
def svg(scale, rounded):
    cart = ('<path d="M12 2H56L60 8V14H66V50L62 54H6L2 50V14H8V8Z" fill="#b2b4b2" stroke="#e2e3e2" stroke-width="2" stroke-linejoin="round"/>'
      '<path d="M6 20h8M6 26h8M6 32h8M6 38h8M54 20h8M54 26h8M54 32h8M54 38h8" stroke="#54585a" stroke-width="3"/><path d="M18 7h32" stroke="#707372" stroke-width="3"/>'
      '<rect x="18" y="13" width="32" height="28" rx="3" fill="#514689"/><rect x="18" y="19" width="32" height="9" fill="#a7a4e0"/><path d="M14 46h40v8H14z" fill="#707372"/>')
    s = 512*scale/68
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><rect width="512" height="512" rx="{96 if rounded else 0}" fill="#1e2026"/>'
            f'<g transform="translate({(512-68*s)/2} {(512-56*s)/2}) scale({s})">{cart}</g></svg>')
open('icons/icon.svg','w').write(svg(.78,True))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    for name,size,scale,rounded in [('icon-192',192,.78,True),('icon-512',512,.78,True),('icon-maskable-512',512,.6,False),('apple-touch-icon',180,.76,False)]:
        pg.set_viewport_size({'width':size,'height':size})
        pg.set_content('<body style="margin:0">'+svg(scale,rounded))
        pg.screenshot(path=f'icons/{name}.png', omit_background=True)
    b.close()
