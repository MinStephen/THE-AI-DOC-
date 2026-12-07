"""CSS for everything that is not a recipe spread: cover, front matter, guides, dividers, extras and back matter."""
from theme import C


def pcss():
    c = C
    return f"""
/* ── shared furniture for text pages ── */
.pad{{position:absolute;left:16mm;right:16mm;top:15mm;bottom:21mm}}
.kick{{font-size:7.4pt;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--acc)}}
.ph{{margin-bottom:5.5mm}}
.ph h1{{font-family:'Playfair Display';font-size:31pt;font-weight:800;line-height:1.04;letter-spacing:-.01em;margin:1.2mm 0 0;text-wrap:balance}}
.ph .lead{{font-size:10.6pt;line-height:1.55;margin-top:3.2mm;max-width:168mm}}
.ph::after{{content:'';display:block;width:22mm;height:.9mm;background:var(--acc);margin-top:4.2mm}}
.h3{{font-size:7.6pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--acc);border-bottom:.35mm solid var(--acc);
     padding-bottom:1.1mm;margin:0 0 2.6mm}}
.h3.ink{{color:{c['ink']};border-color:{c['ink']}}}
.soft{{background:var(--acc-soft);border-radius:2.6mm;padding:4mm 4.4mm}}
.card{{background:#FFFDF8;border:.25mm solid {c['rule']};border-radius:2.6mm;padding:4mm 4.4mm}}
.g2{{display:grid;grid-template-columns:1fr 1fr;gap:5mm}}
.g3{{display:grid;grid-template-columns:repeat(3,1fr);gap:4mm}}
.g4{{display:grid;grid-template-columns:repeat(4,1fr);gap:3.6mm}}
.sm{{font-size:8.2pt;line-height:1.45}}
.xs{{font-size:7.2pt;line-height:1.4;color:{c['ink2']}}}
.pf{{font-family:'Playfair Display'}}
.it{{font-style:italic}}
.icirc{{width:11mm;height:11mm;border-radius:50%;background:var(--acc-soft);display:flex;align-items:center;justify-content:center;flex:none}}
.icirc svg{{width:7.4mm;height:7.4mm;color:var(--acc-deep)}}
.ico100{{display:block}}
.dot-list{{list-style:none;margin:0;padding:0}}
.dot-list li{{position:relative;padding-left:4.4mm;margin-bottom:1.6mm}}
.dot-list li::before{{content:'';position:absolute;left:.4mm;top:1.7mm;width:1.8mm;height:1.8mm;border-radius:50%;background:var(--acc)}}

/* ── cover ── */
.cover{{background:{c['forest']}}}
.cover .top{{position:absolute;left:0;right:0;top:0;height:86mm;text-align:center;color:{c['cream']}}}
.cover .eyebrow{{position:absolute;left:0;right:0;top:13mm;font-size:7.6pt;font-weight:700;letter-spacing:.36em;color:{c['gold2']};text-transform:uppercase}}
.cover .t1{{position:absolute;left:0;right:0;top:21mm;font-family:Anton;font-size:27pt;letter-spacing:.2em;color:{c['gold']};line-height:1}}
.cover .t2{{position:absolute;left:0;right:0;top:33mm;font-family:'Playfair Display';font-weight:800;font-size:57pt;line-height:1;letter-spacing:-.012em}}
.cover .tag{{position:absolute;left:0;right:0;top:64mm;display:flex;align-items:center;justify-content:center;gap:5mm;
            font-family:'Playfair Display';font-style:italic;font-size:17pt;color:{c['gold2']}}}
.cover .tag i{{display:block;width:22mm;height:.35mm;background:{c['gold']}}}
.cover .table{{position:absolute;left:0;right:0;top:86mm;height:177mm;overflow:hidden}}
.cover .cloth{{position:absolute;top:0;bottom:0;width:50%}}
.cover .cloth.l{{left:0}} .cover .cloth.r{{right:0}}
.cover .table::before{{content:'';position:absolute;left:0;right:0;top:0;height:7mm;background:linear-gradient(rgba(0,0,0,.32),transparent);z-index:1}}
.cover .table::after{{content:'';position:absolute;left:0;right:0;bottom:0;height:7mm;background:linear-gradient(transparent,rgba(0,0,0,.28));z-index:1}}
.cover .seam{{position:absolute;left:calc(50% - .8mm);width:1.6mm;top:0;bottom:0;background:{c['gold']};box-shadow:0 0 1.4mm rgba(0,0,0,.35);z-index:1}}
.cover svg.scene{{position:absolute;inset:0;width:100%;height:100%;z-index:2}}
.cover .foot{{position:absolute;left:0;right:0;bottom:0;height:34mm;text-align:center;color:{c['cream']}}}
.cover .foot b{{display:block;margin-top:8.6mm;font-size:15pt;letter-spacing:.42em;font-weight:700;padding-left:.42em}}
.cover .foot span{{display:block;margin-top:2.2mm;font-family:'Playfair Display';font-style:italic;font-size:10.6pt;color:{c['gold2']}}}

/* ── inside cover, title, copyright, note ── */
.ic{{background:{c['forest']};color:{c['cream']}}}
.ic .frame{{position:absolute;inset:12mm;border:.5mm solid {c['gold']}}}
.ic .frame::after{{content:'';position:absolute;inset:1.6mm;border:.25mm solid {c['gold']};opacity:.7}}
.ic .in{{position:absolute;inset:30mm 28mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}}
.ic q{{font-family:'Playfair Display';font-style:italic;quotes:'“' '”';display:block}}
.ic q.big{{font-size:19pt;line-height:1.42}}
.ic q.small{{font-size:13pt;line-height:1.45;color:{c['gold2']}}}
.ic .ref{{font-size:7.6pt;letter-spacing:.3em;text-transform:uppercase;color:{c['gold']};font-weight:700;margin:5mm 0 0}}
.ic .sep{{width:30mm;height:10mm;margin:12mm 0;background-repeat:repeat-x;background-size:auto 100%}}
.emblem{{position:relative;border-radius:50%;overflow:hidden;display:flex;box-shadow:0 0 0 1.1mm {c['gold']},0 0 0 2.2mm {c['paper']},0 0 0 2.6mm {c['gold']}}}
.emblem i{{flex:1;display:block}}
.emblem .c{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:50%;background:{c['cream']};
           box-shadow:0 0 0 .8mm {c['gold']};display:flex;align-items:center;justify-content:center}}
.tp{{text-align:center}}
.tp .emblem{{position:absolute;left:calc(50% - 25mm);top:42mm;width:50mm;height:50mm}}
.tp .t{{position:absolute;left:18mm;right:18mm;top:112mm}}
.tp .t .k{{font-family:Anton;font-size:20pt;letter-spacing:.22em;color:{c['gold']};padding-left:.22em}}
.tp .t h1{{font-family:'Playfair Display';font-size:44pt;font-weight:800;line-height:1.02;margin-top:2mm}}
.tp .t .tg{{font-family:'Playfair Display';font-style:italic;font-size:16pt;color:{c['n']};margin-top:5mm}}
.tp .t .st{{font-size:10.4pt;line-height:1.5;max-width:120mm;margin:6mm auto 0;color:{c['ink2']}}}
.tp .au{{position:absolute;left:0;right:0;top:206mm;font-size:13pt;letter-spacing:.4em;font-weight:700;padding-left:.4em}}
.tp .pub{{position:absolute;left:0;right:0;bottom:22mm;font-size:7.4pt;letter-spacing:.24em;text-transform:uppercase;color:{c['ink2']}}}
.tp .pub i{{display:block;width:12mm;height:.35mm;background:{c['gold']};margin:0 auto 3mm}}
.cr{{position:absolute;left:16mm;right:58mm;bottom:22mm;font-size:7.8pt;line-height:1.55;color:{c['ink2']}}}
.cr p{{margin:0 0 2.6mm}} .cr b{{color:{c['ink']}}}
.cr .first{{font-family:'Playfair Display';font-size:11pt;line-height:1.35;color:{c['ink']};margin-bottom:5mm}}
.ded{{position:absolute;left:30mm;right:30mm;top:28mm;text-align:center}}
.ded .orn{{height:8mm;width:28mm;margin:0 auto 4mm;background-repeat:repeat-x;background-size:auto 100%}}
.ded p{{font-family:'Playfair Display';font-style:italic;font-size:14pt;line-height:1.5;color:{c['ink']}}}
.note{{position:absolute;left:20mm;right:20mm;top:82mm;bottom:20mm}}
.note h2{{font-family:'Playfair Display';font-size:26pt;font-weight:800;margin:1.4mm 0 5mm}}
.note p{{font-size:10.6pt;line-height:1.66;margin:0 0 3.6mm}}
.note p.dc::first-letter{{font-family:'Playfair Display';font-weight:800;float:left;font-size:40pt;line-height:.86;margin:1.2mm 2.4mm 0 0;color:{c['n']}}}
.sig{{margin-top:6mm;display:flex;align-items:center;gap:4mm}}
.sig b{{font-family:'Playfair Display';font-style:italic;font-weight:600;font-size:19pt;color:{c['forest']}}}
.sig span{{font-size:7.4pt;letter-spacing:.18em;text-transform:uppercase;color:{c['ink2']}}}

/* ── contents ── */
.toc h1{{font-family:'Playfair Display';font-size:40pt;font-weight:800;line-height:1}}
.toc .sec{{display:flex;align-items:center;gap:3mm;margin:6mm 0 3mm}}
.toc .sec b{{font-size:7.6pt;letter-spacing:.2em;text-transform:uppercase;color:var(--acc)}}
.toc .sec i{{flex:1;height:.35mm;background:var(--acc)}}
.toc .sec span{{font-family:'Playfair Display';font-style:italic;font-size:15pt;font-weight:700}}
.tl{{display:grid;grid-template-columns:1fr 1fr;column-gap:8mm;row-gap:1.5mm}}
.tl a{{display:flex;align-items:center;gap:2.8mm;color:inherit;text-decoration:none;font-size:9.8pt;line-height:1.2;min-height:13.4mm}}
.tl a .th{{width:12mm;height:12mm;border-radius:50%;background:#ddd center/cover;flex:none;box-shadow:0 0 0 .35mm #fff,0 0 0 .6mm var(--acc)}}
.tl a .th.ic{{background:var(--acc-soft);display:flex;align-items:center;justify-content:center}}
.tl a .th.ic svg{{width:9.4mm;height:9.4mm}}
.tl a .th.dish{{background:#1F3058;overflow:hidden}}
.th.dish svg,.div .ring i svg{{width:100%;height:100%;display:block}}
.tl .dishmini .o{{stroke-width:.55}}
.div .ring .dishmini .o{{stroke-width:.9}}
.tl a .nm{{flex:1;display:flex;flex-direction:column}}
.tl a .nm small{{font-size:6.6pt;letter-spacing:.12em;text-transform:uppercase;color:{c['ink2']};margin-top:.5mm}}
.tl a .no{{font-family:'Playfair Display';font-weight:800;color:var(--acc);font-size:10pt;width:6mm;text-align:right;flex:none}}
.tl a em{{font-style:normal;font-weight:700;font-size:9.4pt;min-width:7mm;text-align:right}}
.tl.plain a{{min-height:0;padding:1.5mm 0;border-bottom:.2mm dotted {c['rule']}}}
.lead2{{font-size:10pt;line-height:1.5;color:{c['ink2']};max-width:150mm;margin-top:3mm}}

/* ── why / gmo ── */
.reason{{display:flex;gap:4mm}}
.reason .n{{font-family:'Playfair Display';font-size:30pt;font-weight:800;line-height:.9;color:var(--acc);width:9mm;flex:none}}
.reason h3{{font-family:'Playfair Display';font-size:13.5pt;font-weight:700;margin:0 0 1.6mm;line-height:1.2}}
.reason p{{font-size:9.4pt;line-height:1.55;margin:0}}
.balance{{border-left:1.2mm solid {c['gold']};background:{c['gmo_soft']};padding:4mm 5mm;font-size:9.6pt;line-height:1.55;border-radius:0 2.6mm 2.6mm 0}}
.crop{{display:flex;gap:2.4mm;align-items:center;background:#FFFDF8;border:.25mm solid {c['rule']};border-radius:2.4mm;padding:2mm 2.4mm}}
.crop svg{{width:13mm;height:13mm;flex:none}}
.crop b{{display:block;font-size:8.8pt;line-height:1.2}}
.crop span{{font-size:7.2pt;color:{c['ink2']};line-height:1.3;display:block;margin-top:.4mm}}
.chips span{{display:inline-block;font-size:7.8pt;font-weight:600;padding:1mm 2.4mm;border-radius:6mm;background:{c['budget_soft']};color:{c['n_deep']};margin:0 1.2mm 1.6mm 0}}
.tline{{position:relative;display:grid;grid-template-columns:repeat(6,1fr);gap:2.4mm;padding-top:7mm}}
.tline::before{{content:'';position:absolute;left:2mm;right:2mm;top:2.4mm;height:.5mm;background:{c['n']}}}
.tline div{{position:relative;font-size:7.4pt;line-height:1.38}}
.tline div::before{{content:'';position:absolute;left:0;top:-6.2mm;width:3.4mm;height:3.4mm;border-radius:50%;background:{c['paper']};border:.7mm solid {c['n']}}}
.tline b{{display:block;font-family:'Playfair Display';font-size:12pt;color:{c['n']};margin-bottom:.6mm}}
.lab4 div{{font-size:8pt;line-height:1.45}} .lab4 b{{display:block;font-size:8.6pt;margin-bottom:.6mm}}

/* ── shopping ── */
.safe li{{display:flex;gap:3mm;margin-bottom:3.2mm;font-size:9.2pt;line-height:1.5}}
.safe li svg{{width:6mm;height:6mm;flex:none;margin-top:.4mm}}
.safe ul{{list-style:none;margin:0;padding:0}}
.tbl{{width:100%;border-collapse:collapse;font-size:8.8pt;line-height:1.4}}
.tbl th{{text-align:left;font-size:6.8pt;letter-spacing:.16em;text-transform:uppercase;color:{c['ink2']};font-weight:700;padding:0 0 1.4mm;border-bottom:.35mm solid {c['ink']}}}
.tbl td{{padding:1.7mm 2mm 1.7mm 0;border-bottom:.2mm solid {c['rule']};vertical-align:top}}
.tbl td:first-child{{font-weight:700}}
.tbl .arrow{{color:var(--acc);font-weight:700}}
.pantry{{display:grid;grid-template-columns:repeat(6,1fr);gap:2.4mm 2mm;text-align:center}}
.pantry div{{font-size:7.2pt;line-height:1.25;font-weight:600}}
.pantry svg{{width:14mm;height:14mm;display:block;margin:0 auto 1mm}}
.mk{{display:flex;gap:3.4mm;margin-bottom:3.6mm}}
.mk svg{{width:14mm;height:14mm;flex:none}}
mark{{background:#F7D35C;padding:0 .4mm;border-radius:.6mm}}
.mk b{{display:block;font-family:'Playfair Display';font-size:11.5pt;margin-bottom:.6mm}}
.mk p{{font-size:8.9pt;line-height:1.5;margin:0}}
.photo{{background:#ccc center/cover no-repeat;position:relative}}
.photo .credit{{position:absolute;left:3mm;bottom:2mm;font-size:5.4pt;color:#fff;text-shadow:0 0 1mm rgba(0,0,0,.8)}}

/* ── budget ── */
.rules{{counter-reset:r;display:grid;grid-template-columns:1fr 1fr;gap:4.6mm 7mm}}
.rules div{{position:relative;padding-left:12mm;font-size:9.2pt;line-height:1.5}}
.rules div::before{{counter-increment:r;content:counter(r);position:absolute;left:0;top:-.4mm;width:8.4mm;height:8.4mm;border-radius:50%;background:{c['budget']};color:#fff;
                   font-weight:800;font-size:10pt;display:flex;align-items:center;justify-content:center}}
.rules b{{display:block;font-family:'Playfair Display';font-size:11.5pt;margin-bottom:.4mm}}
.howrow{{display:grid;grid-template-columns:repeat(4,1fr);gap:3.6mm}}
.howrow .st{{position:relative}}
.howrow svg.ill{{width:100%;height:auto;display:block}}
.howrow .no{{position:absolute;left:-1.4mm;top:-1.4mm;width:6.4mm;height:6.4mm;border-radius:50%;background:var(--acc);color:#fff;font-weight:800;font-size:9pt;display:flex;align-items:center;justify-content:center}}
.howrow b{{display:block;font-size:8.8pt;margin:1.8mm 0 .6mm}}
.howrow p{{font-size:8.2pt;line-height:1.42;margin:0}}

/* ── basics / safety ── */
.tools{{display:grid;grid-template-columns:repeat(6,1fr);gap:3mm 2mm;text-align:center}}
.tools div{{font-size:7.4pt;line-height:1.25;font-weight:600}}
.tools svg{{width:10mm;height:10mm;display:block;margin:0 auto 1.2mm;color:{c['forest']}}}
.flames{{display:flex;flex-direction:column;gap:2.4mm}}
.flames div{{display:flex;gap:3mm;align-items:center;font-size:8.6pt;line-height:1.35}}
.flames svg{{width:16mm;height:9mm;flex:none}}
.saf{{display:grid;grid-template-columns:1fr 1fr;gap:4.4mm 6mm}}
.saf div{{display:flex;gap:3mm;font-size:9pt;line-height:1.5}}
.saf .n{{width:8mm;height:8mm;border-radius:2mm;background:{c['forest']};color:{c['gold2']};font-weight:800;display:flex;align-items:center;justify-content:center;flex:none;font-size:10pt}}
.saf b{{display:block;font-family:'Playfair Display';font-size:11.5pt;margin-bottom:.5mm}}

/* ── foundations ── */
.fnd{{display:grid;grid-template-columns:62mm 1fr;gap:6mm;padding:5mm 0;border-bottom:.35mm solid {c['rule']}}}
.fnd:last-child{{border-bottom:0}}
.fnd svg.ill{{width:100%;height:auto;display:block}}
.fnd h2{{font-family:'Playfair Display';font-size:19pt;font-weight:800;line-height:1.05}}
.fnd .sub{{font-family:'Playfair Display';font-style:italic;color:var(--acc);font-size:10.5pt;margin:.8mm 0 2.6mm}}
.fnd .ing{{display:grid;grid-template-columns:1fr 1fr;gap:1.4mm 4mm;margin:2mm 0 3mm}}
.fnd .ing div{{display:flex;gap:1.8mm;align-items:center;font-size:8.4pt;line-height:1.3}}
.fnd .ing svg{{width:7mm;height:7mm;flex:none}}
.fnd ol{{margin:0;padding-left:4.6mm;font-size:9pt;line-height:1.5}} .fnd ol li{{margin-bottom:1.2mm}}
.fnd .use{{margin-top:2.6mm;font-size:8.8pt;line-height:1.45;background:var(--acc-soft);border-radius:2mm;padding:2.2mm 3mm}}
.fnd .mk2{{font-size:7pt;letter-spacing:.14em;text-transform:uppercase;color:{c['ink2']};font-weight:700}}

/* ── how to read ── */
.mini{{position:relative;height:96mm;display:grid;grid-template-columns:1fr 1fr;gap:2mm;background:#E9E2D4;border-radius:3mm;padding:4mm}}
.mini .pg{{position:relative;background:{c['paper']};box-shadow:0 .6mm 2mm rgba(0,0,0,.18);overflow:hidden}}
.mini .pg div{{position:absolute;border-radius:.6mm}}
.callout{{position:absolute;width:6.4mm;height:6.4mm;border-radius:50%;background:{c['ink']};color:#fff;font-weight:800;font-size:8.6pt;display:flex;align-items:center;justify-content:center;
          box-shadow:0 0 0 .6mm #fff;z-index:3}}
.keys{{display:grid;grid-template-columns:1fr 1fr;gap:2.6mm 7mm;margin-top:5mm}}
.keys div{{display:flex;gap:3mm;font-size:8.8pt;line-height:1.45}}
.keys .k{{width:6.4mm;height:6.4mm;border-radius:50%;background:{c['ink']};color:#fff;font-weight:800;font-size:8.6pt;display:flex;align-items:center;justify-content:center;flex:none}}
.keys b{{font-weight:700}}
.sym{{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm}}
.sym div{{font-size:8pt;line-height:1.4;text-align:center}}
.sym svg{{width:100%;height:auto;display:block;margin-bottom:1.4mm}}
.metakey{{display:flex;justify-content:space-between;border-top:.35mm solid {c['ink']};border-bottom:.35mm solid {c['ink']};padding:2mm 0;margin-top:3mm}}
.metakey div{{display:flex;gap:1.6mm;align-items:center;font-size:8pt}}
.metakey svg{{width:6.4mm;height:6.4mm}}

/* ── dividers ── */
.div .cloth{{position:absolute;inset:0}}
.div{{display:flex;align-items:center;justify-content:center}}
.div .cardd{{position:relative;width:166mm;margin-top:16mm;background:{c['paper']};border-radius:3mm;box-shadow:0 2mm 7mm rgba(0,0,0,.35);
            padding:31mm 13mm 12mm;text-align:center}}
.div .ring{{position:absolute;left:0;right:0;top:-21mm;display:flex;justify-content:center;gap:2.6mm}}
.div .ring i{{display:block;width:30mm;height:30mm;border-radius:50%;background:#ccc center/cover;box-shadow:0 0 0 1.2mm {c['paper']},0 1.4mm 3mm rgba(0,0,0,.35)}}
.div .ring i:nth-child(2),.div .ring i:nth-child(4){{margin-top:-6mm}}
.div .ring i:nth-child(3){{margin-top:-10mm}}
.div .pt{{font-family:Anton;font-size:15pt;letter-spacing:.3em;color:var(--acc);padding-left:.3em}}
.div h1{{font-family:'Playfair Display';font-size:40pt;font-weight:800;line-height:1.02;margin:2mm 0 4mm}}
.div .lead{{font-size:10.4pt;line-height:1.55;max-width:140mm;margin:0 auto}}
.div .lst{{columns:2;column-gap:8mm;text-align:left;margin-top:8mm;font-size:9.8pt;line-height:1.3}}
.div .lst a{{display:flex;gap:2mm;align-items:baseline;color:inherit;text-decoration:none;padding:1.7mm 0;border-bottom:.2mm dotted {c['rule']};break-inside:avoid}}
.div .lst a b{{font-family:'Playfair Display';color:var(--acc);font-size:9.6pt;width:5.4mm;flex:none}}
.div .lst a span{{flex:1}} .div .lst a em{{font-style:normal;font-weight:700}}

/* ── extras ── */
.cond{{display:grid;grid-template-columns:1fr 1fr;gap:5mm}}
.cond .card h3{{font-family:'Playfair Display';font-size:14pt;font-weight:800;line-height:1.1}}
.cond .card .mk2{{font-size:6.8pt;letter-spacing:.14em;text-transform:uppercase;color:{c['ink2']};font-weight:700;margin:1mm 0 2.4mm}}
.cond .card ul{{margin:0 0 2.4mm;padding-left:4mm;font-size:8.8pt;line-height:1.45}}
.cond .card p{{font-size:8.8pt;line-height:1.5}}
.cond .card .why{{font-size:8.4pt;line-height:1.45;background:{c['gmo_soft']};border-radius:2mm;padding:2mm 2.6mm;margin:0}}
.cond .card .top{{display:grid;grid-template-columns:40mm 1fr;gap:3.6mm;margin-bottom:2.4mm}}
.cond .card svg.ill{{width:100%;height:auto;display:block}}
.swc{{display:grid;grid-template-columns:repeat(3,1fr);gap:4.6mm 4mm}}
.swc .card{{padding:3mm 3.4mm}}
.swc svg.ill{{width:100%;height:auto;display:block}}
.swc h3{{font-family:'Playfair Display';font-size:13pt;font-weight:800;margin:2.4mm 0 0;display:flex;justify-content:space-between;align-items:baseline}}
.swc h3 small{{font-family:Inter;font-size:6.6pt;letter-spacing:.14em;text-transform:uppercase;color:var(--acc);font-weight:700}}
.swc p{{font-size:8.4pt;line-height:1.45;margin:1.2mm 0 0}}
.swc .nt{{font-size:8pt;line-height:1.4;color:var(--acc-deep);font-weight:600;margin-top:1.6mm}}
.chart .row{{display:grid;grid-template-columns:30mm 1fr 15mm 1fr 9mm;gap:2.4mm;align-items:center;margin-bottom:2.4mm;font-size:8.6pt}}
.chart .v{{font-weight:700;font-size:8pt;white-space:nowrap}}
.chart .row b{{font-weight:700}}
.chart .bar2{{height:4.2mm;background:{c['rule']};border-radius:1mm;position:relative}}
.chart .bar2 i{{position:absolute;left:0;top:0;bottom:0;border-radius:1mm}}
.chart .bar2 em{{position:absolute;right:1.4mm;top:0;font-style:normal;font-size:7.4pt;font-weight:700;line-height:4.2mm}}
.chart .hd{{font-size:6.8pt;letter-spacing:.16em;text-transform:uppercase;color:{c['ink2']};font-weight:700}}
.drink{{display:grid;grid-template-columns:54mm 1fr;gap:6mm;padding-bottom:5mm;margin-bottom:5mm;border-bottom:.35mm solid {c['rule']}}}
.drink:last-child{{border-bottom:0;margin-bottom:0}}
.drink h2{{font-family:'Playfair Display';font-size:22pt;font-weight:800;line-height:1}}
.drink .sub{{font-family:'Playfair Display';font-style:italic;color:var(--acc);font-size:10.5pt;margin:1mm 0 2.6mm}}
.drink ul{{margin:0;padding:0;list-style:none;font-size:8.4pt;line-height:1.35}}
.drink ul li{{display:flex;gap:1.6mm;align-items:center;padding:.9mm 0;border-bottom:.2mm dotted {c['rule']}}}
.drink ul li svg{{width:6mm;height:6mm;flex:none}}
.drink ul li b{{width:16mm;flex:none}}
.drink .stps{{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm}}
.drink .stps .st{{position:relative}}
.drink .stps svg.ill{{width:100%;height:auto;display:block}}
.drink .stps .no{{position:absolute;left:-1.2mm;top:-1.2mm;width:5.8mm;height:5.8mm;border-radius:50%;background:var(--acc);color:#fff;font-weight:800;font-size:8.4pt;display:flex;align-items:center;justify-content:center}}
.drink .stps p{{font-size:7.9pt;line-height:1.38;margin:1.4mm 0 0}}
.drink .why{{margin-top:3.4mm;display:grid;grid-template-columns:1fr auto;gap:4mm;align-items:center}}
.drink .why .box{{margin:0}}
.drink .kc{{text-align:center}} .drink .kc b{{display:block;font-family:'Playfair Display';font-size:24pt;font-weight:800;line-height:1}}
.drink .kc span{{font-size:6.8pt;letter-spacing:.12em;text-transform:uppercase;color:{c['ink2']}}}
.snk{{display:grid;grid-template-columns:1fr 1fr;gap:5mm}}
.snk .card{{padding:0;overflow:hidden}}
.snk .art{{height:40mm;position:relative}}
.snk .art svg{{position:absolute;inset:0;width:100%;height:100%}}
.snk .bd{{padding:3.4mm 4mm 4mm}}
.snk h3{{font-family:'Playfair Display';font-size:14pt;font-weight:800;display:flex;justify-content:space-between;align-items:baseline}}
.snk h3 small{{font-family:Inter;font-size:8pt;font-weight:700;color:var(--acc)}}
.snk .sub{{font-family:'Playfair Display';font-style:italic;color:var(--acc);font-size:9.5pt;margin:.4mm 0 2mm}}
.snk p{{font-size:8.8pt;line-height:1.5;margin:0 0 2mm}}
.snk .why{{font-size:8.2pt;line-height:1.45;color:{c['health']};font-weight:600;margin:0}}

/* ── back matter ── */
.plan{{width:100%;border-collapse:separate;border-spacing:0 1.6mm;font-size:8.6pt;line-height:1.3}}
.plan th{{font-size:6.8pt;letter-spacing:.16em;text-transform:uppercase;color:{c['ink2']};text-align:left;font-weight:700;padding:0 2mm}}
.plan td{{background:#FFFDF8;padding:2.2mm 2.4mm;vertical-align:top;border-top:.25mm solid {c['rule']};border-bottom:.25mm solid {c['rule']}}}
.plan td:first-child{{background:var(--acc);color:#fff;font-weight:800;text-align:center;border-radius:2mm 0 0 2mm;width:13mm;vertical-align:middle;font-size:8pt;letter-spacing:.08em}}
.plan td:last-child{{border-radius:0 2mm 2mm 0;text-align:right;white-space:nowrap;width:16mm;font-weight:700;vertical-align:middle}}
.plan .itm{{display:block}} .plan .itm em{{font-style:normal;color:var(--acc);font-weight:700;font-size:7.6pt}}
.plan .lft{{display:inline-block;font-size:6pt;letter-spacing:.1em;text-transform:uppercase;font-weight:700;background:{c['gold2']};color:{c['ink']};padding:.2mm 1.2mm;border-radius:1mm;margin-right:1mm;vertical-align:.3mm}}
.ntab{{width:100%;border-collapse:collapse;font-size:7.5pt;line-height:1.15}}
.ntab th{{font-size:6.2pt;letter-spacing:.12em;text-transform:uppercase;color:{c['ink2']};font-weight:700;text-align:right;padding:0 1.4mm 1.2mm;border-bottom:.35mm solid {c['ink']}}}
.ntab th.l,.ntab td.l{{text-align:left}}
.ntab td{{padding:.5mm 1.4mm;text-align:right;border-bottom:.2mm solid {c['rule']};white-space:nowrap}}
.ntab tr.sec td{{font-family:'Playfair Display';font-style:italic;font-weight:700;color:var(--acc);border-bottom:.35mm solid var(--acc);padding-top:1.8mm;text-align:left;font-size:9pt}}
.ntab td.kc{{font-weight:800}}
.ntab .kb{{display:inline-block;height:2mm;background:var(--acc);border-radius:1mm;vertical-align:middle;opacity:.75}}
.gl{{width:100%;border-collapse:collapse;font-size:8.1pt;line-height:1.25}}
.gl th{{font-size:6.8pt;letter-spacing:.16em;text-transform:uppercase;text-align:left;padding:0 2mm 1.4mm 0;border-bottom:.35mm solid {c['ink']};color:{c['ink2']}}}
.gl td{{padding:.8mm 2mm .8mm 0;border-bottom:.2mm solid {c['rule']}}}
.gl td:first-child{{font-weight:700}}
.gl tr:nth-child(even) td{{background:rgba(198,154,58,.06)}}
.idx{{columns:3;column-gap:6mm;column-fill:auto;font-size:7.5pt;line-height:1.33}}
.idx h4{{font-family:'Playfair Display';font-size:10pt;font-weight:800;color:var(--acc);margin:1.6mm 0 .4mm;break-after:avoid}}
.idx div{{break-inside:avoid;padding-left:3mm;text-indent:-3mm}}
.idx div em{{font-style:normal;font-weight:700}}
.idx .grp{{font-size:6.8pt;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:{c['ink2']};border-bottom:.35mm solid {c['ink']};padding-bottom:1mm;margin:0 0 1.6mm;column-span:none}}
.about .coh{{width:56mm;box-shadow:0 2mm 6mm rgba(0,0,0,.35);display:block}}
.about p{{font-size:10.2pt;line-height:1.62}}
.cred{{columns:2;column-gap:6mm;font-size:6pt;line-height:1.3;color:{c['ink2']}}}
.cred div{{break-inside:avoid;margin-bottom:.9mm}}
.cred b{{color:{c['ink']}}}
.srcs div{{font-size:7.6pt;line-height:1.45;margin-bottom:1.6mm}} .srcs b{{color:{c['ink']}}}
.bk{{background:{c['forest']};color:{c['cream']}}}
.bk .in{{position:absolute;left:20mm;right:20mm;top:16mm;bottom:46mm;text-align:center;display:flex;flex-direction:column;align-items:center}}
.bk .bl{{font-family:'Playfair Display';font-size:15.5pt;line-height:1.42;margin:5mm 0 6mm;text-wrap:balance}}
.bk .grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:3.2mm;width:100%;margin-bottom:7mm}}
.bk figure{{margin:0}} .bk figure i{{display:block;aspect-ratio:1;border-radius:2.2mm;background-size:cover;background-position:center;box-shadow:0 0 0 .5mm {c['gold']}}}
.bk figcaption{{font-size:6.6pt;letter-spacing:.14em;text-transform:uppercase;font-weight:700;color:{c['gold2']};margin-top:1.6mm}}
.bk .band2{{position:absolute;left:0;right:0;bottom:30mm;height:9mm;display:flex}} .bk .band2 i{{flex:1}}
.bk ul{{list-style:none;margin:0 auto;padding:0;max-width:140mm;text-align:left;font-size:9.6pt;line-height:1.45}}
.bk li{{display:flex;gap:3mm;margin-bottom:2.1mm}} .bk li::before{{content:'';width:2.2mm;height:2.2mm;margin-top:1.7mm;border-radius:50%;background:{c['gold']};flex:none}}
.bk q{{display:block;font-family:'Playfair Display';font-style:italic;font-size:18pt;color:{c['gold2']};quotes:'“' '”';margin-top:6mm}}
.bk .qs{{font-size:7.2pt;letter-spacing:.24em;text-transform:uppercase;color:{c['gold']};font-weight:700;margin-top:2.2mm}}
.bk .au{{position:absolute;left:0;right:0;bottom:10mm;text-align:center;font-size:13pt;letter-spacing:.42em;font-weight:700;padding-left:.42em}}
.bk .au small{{display:block;font-family:'Playfair Display';font-style:italic;font-weight:400;letter-spacing:0;font-size:9.5pt;color:{c['gold2']};margin-top:2.4mm;padding-right:.42em}}
"""

