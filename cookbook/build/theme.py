"""Colours, type, textile patterns and page furniture shared by every page."""
import urllib.parse

C = dict(paper='#FBF6EC', ink='#2B2118', ink2='#5E5145', rule='#E4D7C0', forest='#1D3A2E', forest2='#14281F',
         gold='#C69A3A', gold2='#E7C77A', cream='#FFF9EE',
         w='#4E7A39', w_soft='#EDF1E1', w_deep='#2F4D22',      # Part One: the Western kitchen (olive & wheat)
         n='#C0451B', n_soft='#FBE8DA', n_deep='#7E2A0E',      # Part Two: the Nigerian kitchen (palm oil)
         indigo='#24386A', indigo_soft='#DCE3F1',              # adire indigo
         health='#2E7B4D', health_soft='#E5F1E8', gmo='#A67C12', gmo_soft='#FBF1D6',
         budget='#B5462A', budget_soft='#FBE6DE', tip='#2F6787', tip_soft='#E1ECF3')


def uri(svg):
    """CSS url() for an inline SVG, safe inside a double-quoted style attribute"""
    svg = svg.replace('"', "'")
    return "url('data:image/svg+xml;utf8," + urllib.parse.quote(svg, safe=" =:/,;()") + "')"


def gingham(c='#4E7A39', op=0.16, size=16):
    s = size
    return uri(f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}">'
               f'<rect width="{s}" height="{s}" fill="#FFFDF7"/>'
               f'<rect width="{s/2}" height="{s}" fill="{c}" opacity="{op}"/>'
               f'<rect width="{s}" height="{s/2}" fill="{c}" opacity="{op}"/></svg>')


def adire(c='#24386A', bg='#DCE3F1', size=44):
    """an adire eleko-inspired tile: resist-dyed circles, dots and crossed lines"""
    s = size; h = s / 2
    return uri(f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}">'
               f'<rect width="{s}" height="{s}" fill="{c}"/>'
               f'<circle cx="{h/2}" cy="{h/2}" r="{h*0.38}" fill="none" stroke="{bg}" stroke-width="1.6"/>'
               f'<circle cx="{h/2}" cy="{h/2}" r="{h*0.18}" fill="{bg}"/>'
               f'<circle cx="{h+h/2}" cy="{h+h/2}" r="{h*0.38}" fill="none" stroke="{bg}" stroke-width="1.6"/>'
               f'<circle cx="{h+h/2}" cy="{h+h/2}" r="{h*0.18}" fill="{bg}"/>'
               f'<path d="M{h+3},3 L{s-3},{h-3} M{s-3},3 L{h+3},{h-3}" stroke="{bg}" stroke-width="1.4"/>'
               f'<path d="M3,{h+3} L{h-3},{s-3} M{h-3},{h+3} L3,{s-3}" stroke="{bg}" stroke-width="1.4"/>'
               + ''.join(f'<circle cx="{x}" cy="{y}" r="1.3" fill="{bg}"/>' for x in (h + h/2,) for y in (h/2 - 7, h/2 + 7))
               + ''.join(f'<circle cx="{x}" cy="{y}" r="1.3" fill="{bg}"/>' for x in (h/2 - 7, h/2 + 7) for y in (h + h/2,))
               + f'<path d="M0,{h} H{s} M{h},0 V{s}" stroke="{bg}" stroke-width=".6" opacity=".6"/></svg>')


def wheat_band(c='#C69A3A'):
    return uri('<svg xmlns="http://www.w3.org/2000/svg" width="30" height="16">'
               f'<path d="M3,13 Q15,9 27,13" stroke="{c}" stroke-width="1.2" fill="none"/>'
               + ''.join(f'<ellipse cx="{6+i*5}" cy="{10.5-(i%2)*1.2}" rx="2.6" ry="1.2" fill="{c}" transform="rotate(-25 {6+i*5} {10.5-(i%2)*1.2})"/>' for i in range(4))
               + '</svg>')


FONT_CSS = """
@font-face{font-family:'Playfair Display';font-style:normal;font-weight:400;src:url(../../fonts/static/PlayfairDisplay-400.ttf)}
@font-face{font-family:'Playfair Display';font-style:normal;font-weight:500;src:url(../../fonts/static/PlayfairDisplay-500.ttf)}
@font-face{font-family:'Playfair Display';font-style:normal;font-weight:600;src:url(../../fonts/static/PlayfairDisplay-600.ttf)}
@font-face{font-family:'Playfair Display';font-style:normal;font-weight:700;src:url(../../fonts/static/PlayfairDisplay-700.ttf)}
@font-face{font-family:'Playfair Display';font-style:normal;font-weight:800;src:url(../../fonts/static/PlayfairDisplay-800.ttf)}
@font-face{font-family:'Playfair Display';font-style:normal;font-weight:900;src:url(../../fonts/static/PlayfairDisplay-900.ttf)}
@font-face{font-family:Inter;font-style:normal;font-weight:400;src:url(../../fonts/static/Inter-400.ttf)}
@font-face{font-family:Inter;font-style:normal;font-weight:500;src:url(../../fonts/static/Inter-500.ttf)}
@font-face{font-family:Inter;font-style:normal;font-weight:600;src:url(../../fonts/static/Inter-600.ttf)}
@font-face{font-family:Inter;font-style:normal;font-weight:700;src:url(../../fonts/static/Inter-700.ttf)}
@font-face{font-family:Inter;font-style:normal;font-weight:800;src:url(../../fonts/static/Inter-800.ttf)}
@font-face{font-family:Inter;font-style:normal;font-weight:900;src:url(../../fonts/static/Inter-900.ttf)}
@font-face{font-family:Inter;font-style:italic;font-weight:400;src:url(../../fonts/Inter-Italic.otf)}
@font-face{font-family:Inter;font-style:italic;font-weight:600;src:url(../../fonts/Inter-SemiBoldItalic.otf)}
@font-face{font-family:Anton;src:url(../../fonts/Anton-Regular.ttf)}
"""


def css():
    import os
    pf_it = open(os.path.join(os.path.dirname(__file__), '..', 'fonts', 'pf_italic_local.css')).read()
    c = C
    return FONT_CSS + pf_it + f"""
@page{{size:210mm 297mm;margin:0}}
*{{box-sizing:border-box}}
html,body{{margin:0;padding:0;background:#777}}
body{{font-family:Inter,sans-serif;color:{c['ink']};font-size:9.2pt;line-height:1.42;-webkit-print-color-adjust:exact;print-color-adjust:exact;
     font-variant-numeric:lining-nums;hyphens:auto}}
.page{{width:210mm;height:297mm;position:relative;overflow:hidden;background:{c['paper']};break-after:page;page-break-after:always;margin:0 auto}}
@media screen{{.page{{margin:0 auto 6mm}}}}
.pf{{font-family:'Playfair Display',serif}}
h1,h2,h3,h4{{margin:0;font-weight:700}}
p{{margin:0 0 2.2mm}}
.w{{--acc:{c['w']};--acc-soft:{c['w_soft']};--acc-deep:{c['w_deep']}}}
.n{{--acc:{c['n']};--acc-soft:{c['n_soft']};--acc-deep:{c['n_deep']}}}
.x{{--acc:{c['forest']};--acc-soft:#E8EFE9;--acc-deep:{c['forest2']}}}
.ill .o{{stroke:{c['ink']};stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}}
.ill *{{vector-effect:non-scaling-stroke}}
.ico .o{{stroke:{c['ink']};stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round}}
.ico *{{vector-effect:non-scaling-stroke}}

/* folio */
.folio{{position:absolute;bottom:8mm;font-size:7.4pt;letter-spacing:.12em;text-transform:uppercase;color:{c['ink2']};display:flex;gap:3mm;align-items:center}}
.folio b{{font-family:'Playfair Display';font-size:11pt;letter-spacing:0;color:var(--acc,{c['ink']});font-weight:700}}
.even .folio{{left:12mm}} .odd .folio{{right:12mm;flex-direction:row-reverse}}

/* small caps label */
.lab{{font-size:7.2pt;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--acc)}}

/* ── recipe: left page ── */
.hero{{position:absolute;left:0;top:0;width:210mm;height:116mm;background:#ccc center/cover no-repeat}}
.hero::after{{content:'';position:absolute;inset:auto 0 0 0;height:30mm;background:linear-gradient(transparent,rgba(20,16,10,.35))}}
.hero .num{{position:absolute;left:12mm;top:10mm;width:17mm;height:17mm;border-radius:50%;background:{c['paper']};z-index:2;
           display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 1mm 3mm rgba(0,0,0,.25)}}
.hero .num small{{font-size:5.6pt;letter-spacing:.14em;font-weight:700;color:var(--acc);text-transform:uppercase;line-height:1}}
.hero .num span{{font-family:'Playfair Display';font-size:17pt;font-weight:800;line-height:1;color:{c['ink']}}}
.hero .cat{{position:absolute;right:12mm;bottom:6mm;z-index:2;background:var(--acc);color:#fff;font-size:7pt;font-weight:700;letter-spacing:.16em;
           text-transform:uppercase;padding:1.6mm 3.2mm;border-radius:10mm}}
.hero .credit{{position:absolute;left:12mm;bottom:3mm;z-index:2;font-size:5.4pt;color:#fff;opacity:.85;max-width:120mm}}
.hero.art{{background:var(--acc-soft)}}
.hero.art svg{{position:absolute;inset:0;width:100%;height:100%}}
.rl{{position:absolute;left:12mm;right:12mm;top:122mm;bottom:15mm}}
.rl h1{{font-family:'Playfair Display';font-size:29pt;line-height:1.04;font-weight:800;letter-spacing:-.01em}}
.rl .sub{{font-family:'Playfair Display';font-style:italic;font-size:12.5pt;color:var(--acc);margin:1mm 0 2.6mm}}
.rl .intro{{font-size:10.2pt;line-height:1.5;color:{c['ink']};max-width:180mm}}
.meta{{display:flex;margin:3.2mm 0 4.2mm;border-top:.35mm solid {c['ink']};border-bottom:.35mm solid {c['ink']}}}
.meta div{{flex:1;padding:1.8mm 0 1.6mm 3mm;border-left:.2mm solid {c['rule']};display:flex;gap:2mm;align-items:center}}
.meta div:first-child{{border-left:0;padding-left:0}}
.meta svg{{width:7mm;height:7mm;flex:none}}
.meta small{{display:block;font-size:6pt;letter-spacing:.14em;text-transform:uppercase;color:{c['ink2']};font-weight:600}}
.meta b{{font-size:9.6pt;white-space:nowrap}}
.coins i{{display:inline-block;width:2.4mm;height:2.4mm;border-radius:50%;border:.3mm solid {c['ink']};margin-right:.6mm;vertical-align:-.2mm}}
.coins i.f{{background:{c['gold']}}}
.cols{{display:flex;gap:7mm}}
.ingr{{flex:1.55}}
.ingr h3,.nut h3{{font-size:7.4pt;letter-spacing:.18em;text-transform:uppercase;color:var(--acc);border-bottom:.35mm solid var(--acc);padding-bottom:1mm;margin-bottom:1.6mm}}
.ingr table{{width:100%;border-collapse:collapse;font-size:calc(9.6pt*var(--k,1))}}
.ingr td{{padding:calc(1.35mm*var(--k,1)) 0;border-bottom:.2mm dotted {c['rule']};vertical-align:top}}
.ingr td.m{{width:26mm;font-weight:700;white-space:nowrap;padding-right:2mm}}
.ingr tr.h td{{font-family:'Playfair Display';font-style:italic;font-weight:700;color:var(--acc);border-bottom:0;padding-top:2mm;font-size:9.2pt}}
.ingr .note{{font-size:7.6pt;color:{c['ink2']};margin-top:2mm;line-height:1.4}}
.nut{{flex:1}}
.kcal{{display:flex;align-items:baseline;gap:2mm;margin-bottom:1.4mm}}
.kcal b{{font-family:'Playfair Display';font-size:34pt;font-weight:800;line-height:1;color:{c['ink']}}}
.kcal span{{font-size:8pt;color:{c['ink2']};line-height:1.2}}
.bar{{display:grid;grid-template-columns:15mm 1fr 17mm;align-items:center;gap:1.5mm;font-size:8.8pt;margin:1.8mm 0}}
.bar .t{{height:2.6mm;background:{c['rule']};border-radius:2mm;overflow:hidden}}
.bar .t i{{display:block;height:100%;background:var(--acc);border-radius:2mm}}
.bar em{{font-style:normal;text-align:right;font-weight:700}} .bar em small{{font-weight:400;color:{c['ink2']}}}
.rich{{margin-top:3mm}} .rich .lab{{display:block;margin-bottom:1.2mm}}
.chip{{display:inline-block;font-size:8pt;font-weight:600;padding:.8mm 2.2mm;border-radius:6mm;background:var(--acc-soft);color:var(--acc-deep);margin:0 1mm 1.2mm 0}}
.servew{{margin-top:3mm;font-size:9pt;line-height:1.45;border-top:.2mm solid {c['rule']};padding-top:2.2mm}}
.dvnote{{font-size:6.2pt;color:{c['ink2']};margin-top:1.6mm;line-height:1.35}}

/* ── recipe: right page ── */
.rr{{position:absolute;left:11mm;right:11mm;top:12mm;bottom:29mm;overflow:hidden}}
.rl{{overflow:hidden}}
.need{{display:flex;flex-wrap:wrap;align-items:center;gap:1.6mm 4.2mm;margin:-1.2mm 0 4mm;font-size:8.2pt;color:{c['ink2']}}}
.need .lab{{margin-right:.5mm}}
.need span{{display:inline-flex;align-items:center;gap:1.2mm;white-space:nowrap}}
.need svg{{width:5.2mm;height:5.2mm;color:var(--acc-deep)}}
.ingr td.i{{width:7mm;padding:.2mm 1.4mm 0 0}} .ingr td.i svg{{width:5.6mm;height:5.6mm;display:block}}
.band{{position:absolute;left:0;right:0;top:0;height:5mm}}
.rr .head{{display:flex;align-items:baseline;justify-content:space-between;border-bottom:.35mm solid {c['ink']};padding-bottom:1.6mm;margin-bottom:4mm}}
.rr .head h2{{font-family:'Playfair Display';font-size:17pt;font-weight:700}}
.steps{{display:grid;grid-template-columns:repeat(3,1fr);column-gap:5mm;row-gap:calc(4.4mm*var(--k,1))}}
.step{{position:relative}}
.step svg.ill{{width:100%;height:auto;display:block}}
.step .no{{position:absolute;left:-1.6mm;top:-1.6mm;width:7.2mm;height:7.2mm;border-radius:50%;background:var(--acc);color:#fff;font-weight:800;
          font-size:10pt;display:flex;align-items:center;justify-content:center;box-shadow:0 .4mm 1mm rgba(0,0,0,.2)}}
.step p{{font-size:calc(8.9pt*var(--k,1));line-height:1.42;margin:1.8mm 0 0}}
.boxes{{display:grid;grid-template-columns:1.25fr 1fr;gap:3.6mm;margin-top:calc(5mm*var(--k,1))}}
.box{{border-radius:2.4mm;padding:calc(3.4mm*var(--k,1)) 3.8mm calc(3mm*var(--k,1));font-size:calc(9pt*var(--k,1));line-height:1.45}}
.box h4{{font-size:7.6pt;letter-spacing:.16em;text-transform:uppercase;margin-bottom:1.4mm;display:flex;align-items:center;gap:1.6mm}}
.box h4 svg{{width:5mm;height:5mm}}
.box ul{{margin:0;padding-left:3.6mm}} .box li{{margin-bottom:1.1mm}}
.box.hb{{background:{c['health_soft']};grid-row:span 2}} .box.hb h4{{color:{c['health']}}}
.box.gm{{background:{c['gmo_soft']}}} .box.gm h4{{color:{c['gmo']}}}
.box.bu{{background:{c['budget_soft']}}} .box.bu h4{{color:{c['budget']}}}
.box.tp{{background:{c['tip_soft']}}} .box.tp h4{{color:{c['tip']}}}
.duo{{display:grid;grid-template-columns:1fr 1fr;gap:3.6mm;margin-top:3.6mm}}
.wis{{position:absolute;left:11mm;right:11mm;bottom:15mm;border-top:.35mm solid {c['gold']};padding-top:2.6mm;display:flex;gap:4mm;align-items:baseline}}
.wis q{{font-family:'Playfair Display';font-style:italic;font-size:11pt;line-height:1.35;quotes:'\u201c' '\u201d';flex:1}}
.wis span{{font-size:6.8pt;letter-spacing:.14em;text-transform:uppercase;color:{c['gold']};font-weight:700;white-space:nowrap}}
.compact .hero{{height:102mm}} .compact .rl{{top:107mm}} .compact .ingr td{{padding:calc(.8mm*var(--k,1)) 0}} .compact .ingr table{{font-size:calc(9.1pt*var(--k,1))}} .compact .ingr td.i svg{{width:4.8mm;height:4.8mm}}
"""


def folio(n, label, side=None):
    side = side or ('even' if n % 2 == 0 else 'odd')
    return f'<div class="folio"><b>{n}</b><span>{label}</span></div>'


# small line icons for the meta strip and boxes (24x24)
MI = {
 'serves': '<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="13" r="4.5" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M2.5,5 v6 M4.5,5 v6 M3.5,11 v9 M21,5 q-3,3 0,8 v7" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
 'prep': '<path d="M4,18 L15,7 l3,3 L7,21 Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15,7 l3,-3 l3,3 l-3,3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 'cook': '<path d="M4,10 h16 v6 q0,4 -4,4 h-8 q-4,0 -4,-4z M2,10 h20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9,7 q-1.5,-2 0,-4 M13,7 q-1.5,-2 0,-4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
 'cost': '<ellipse cx="12" cy="7" rx="7" ry="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5,7 v5 q0,3 7,3 q7,0 7,-3 v-5 M5,12 v5 q0,3 7,3 q7,0 7,-3 v-5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 'level': '<path d="M4,20 V14 M10,20 V10 M16,20 V6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
 'heart': '<path d="M12,20 C4,14 2,10 4,7 C6,4 10,4 12,8 C14,4 18,4 20,7 C22,10 20,14 12,20Z" fill="currentColor"/>',
 'seed': '<path d="M12,21 V11 M12,13 C6,13 4,9 4,5 C9,5 12,8 12,13 M12,11 C12,6 15,3 20,3 C20,8 17,11 12,11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
 'coin': '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.5,8 v8 M8.5,8 l7,8 M15.5,8 v8 M7,11 h10 M7,13.5 h10" stroke="currentColor" stroke-width="1.3" fill="none"/>',
 'bulb': '<path d="M9,17 h6 M10,20 h4 M12,3 C7.5,3 5.5,6.5 6,9.5 C6.5,12.5 9,13.5 9,16 h6 c0,-2.5 2.5,-3.5 3,-6.5 C18.5,6.5 16.5,3 12,3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 'plate': '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.2"/>',
}


def mi(name, color='currentColor'):
    return f'<svg viewBox="0 0 24 24" style="color:{color}">{MI[name]}</svg>'

EQ = {
 'pot': '<path d="M4,9 h16 v8 q0,3 -3,3 h-10 q-3,0 -3,-3z M2,9 h20 M1,11.5 h3 M20,11.5 h3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M10,6.5 h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 'pan': '<path d="M2,12 h13 q0,6 -6.5,6 q-6.5,0 -6.5,-6z M15,13 l7,-2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>',
 'bowl': '<path d="M2.5,10 h19 q-1,9 -9.5,9 q-8.5,0 -9.5,-9z M9,20.5 h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>',
 'knife': '<path d="M3,19 h18 v2 h-18z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5,15 L17,4 q3,1 1,4 L9,15z M5,15 l-2,2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
 'blender': '<path d="M7,3 h10 l-1.5,12 h-7z M7.5,15 h9 l1,6 h-11z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="18" r="1" fill="currentColor"/>',
 'tray': '<path d="M2,15 l2.5,-5 h15 l2.5,5z M2,15 v2 h20 v-2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 'oven': '<rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="6" y="9" width="12" height="9" rx="1" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M6,6 h1 M9,6 h1 M12,6 h1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 'grill': '<path d="M3,12 h18 M4,12 l2,8 h12 l2,-8 M7,12 v-2 M12,12 v-2 M17,12 v-2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M8,7 q-1,-2 0,-4 M12,7 q-1,-2 0,-4 M16,7 q-1,-2 0,-4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
 'jar': '<path d="M7,6 h10 v13 q0,2 -2,2 h-6 q-2,0 -2,-2z" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="6" y="3" width="12" height="3.5" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/>',
 'mortar': '<path d="M4,11 h16 l-3,9 h-10z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12,11 L19,2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
 'sieve': '<path d="M3,10 h14 q0,7 -7,7 q-7,0 -7,-7z M17,11 l5,-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M6,12 l4,4 M9,11 l5,5 M6,15 l3,-4 M10,16 l4,-5" stroke="currentColor" stroke-width=".7"/>',
 'steam': '<path d="M4,12 h16 v6 q0,3 -3,3 h-10 q-3,0 -3,-3z M4,12 q8,-6 16,0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9,7 q-1,-2 0,-4 M15,7 q-1,-2 0,-4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>',
 'glass': '<path d="M6,4 h12 l-1.5,17 h-9z M6.6,10 h10.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 'whisk': '<path d="M12,21 v-7 M12,14 q-6,-4 0,-11 q6,7 0,11 M12,14 q-3,-5 0,-11 q3,6 0,11" fill="none" stroke="currentColor" stroke-width="1.4"/>',
 'spoon': '<ellipse cx="8" cy="7" rx="3.5" ry="5" fill="none" stroke="currentColor" stroke-width="1.6" transform="rotate(-35 8 7)"/><path d="M10.5,10.5 L20,21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 'masher': '<path d="M12,3 v11 M6,20 l2,-4 h8 l2,4 M6,20 h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>',
 'leaf': '<path d="M3,20 Q4,6 20,4 Q19,19 3,20Z M3,20 L13,10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
 'pin': '<rect x="5" y="9.5" width="14" height="5" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1,12 h4 M19,12 h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
 'skewer': '<path d="M2,20 L22,4" stroke="currentColor" stroke-width="1.4"/><rect x="7" y="11" width="5" height="5" rx="1" transform="rotate(-38 9.5 13.5)" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="13" y="6" width="5" height="5" rx="1" transform="rotate(-38 15.5 8.5)" fill="none" stroke="currentColor" stroke-width="1.4"/>',
 'fork': '<path d="M12,21 V11 M8,3 v5 q0,3 4,3 q4,0 4,-3 v-5 M12,3 v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
}


def eq(name):
    return f'<svg viewBox="0 0 24 24">{EQ[name]}</svg>'
