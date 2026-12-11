(() => {
  'use strict';
  const app = document.querySelector('[data-app]');
  if (!app) return;
  const selectors = { form:'form', one:'#one', two:'#two', result:'.result', output:'[data-output]', detail:'[data-detail]', metrics:'[data-metrics]', heading:'h1[data-heading]', description:'p[data-description]', labelOne:'span[data-label-one]', labelTwo:'span[data-label-two]', note:'.note' };
  const ui = Object.fromEntries(Object.entries(selectors).map(([key, selector]) => [key, document.querySelector(selector)]));
  if (Object.values(ui).some((element) => !element)) return;
  const themes = { 'Estrada Segura':'road','Saia Agora':'trip','Elétrico Compensa':'ev','Chega Quanto':'import','Reajuste Hoje':'rent','Minha Inflação':'money','Saque ou Não':'fgts','Remédio Justo':'health','Confere Loja':'safe','Chassi Claro':'car','Plantão Hoje':'pharmacy','Linha Local':'bus' };
  if (themes[app.dataset.title]) app.dataset.theme = themes[app.dataset.title];
  const config = { title:app.dataset.title||'Protótipo', mode:app.dataset.mode||'lookup', unit:app.dataset.unit||'resultado', note:app.dataset.note||'' };
  const format = new Intl.NumberFormat('pt-BR', { maximumFractionDigits:2 });
  document.title = `${config.title} — protótipo`;
  for (const key of ['heading','description','labelOne','labelTwo','note']) ui[key].textContent = key === 'note' ? config.note : app.dataset[{heading:'heading',description:'description',labelOne:'labelOne',labelTwo:'labelTwo'}[key]] || '';
  ui.result.setAttribute('aria-live','polite');
  ui.form.addEventListener('submit',(event)=>{
    event.preventDefault(); const primary=ui.one.value.trim()||'sua consulta', secondary=ui.two.value; let output,detail,items;
    if(config.mode==='calc') { const amount=Number(primary.replace(/\./g,'').replace(',','.'))||0, factor=Number(secondary)||1.08; output=`${format.format(amount*factor)} ${config.unit}`; detail='Estimativa gerada com os parâmetros informados.'; items=[['Valor informado',format.format(amount)],['Fator aplicado',secondary||'1,08'],['Resultado',output]]; }
    else if(config.mode==='quiz') { output='Demonstração de interface'; detail=`A entrada “${primary}” foi registrada apenas para demonstração; não há análise personalizada.`; items=[['Categoria',secondary||'Geral'],['Entrada',primary],['Situação','Sem análise automática']]; }
    else { output='Consulta demonstrativa pronta'; detail=`Esta interface demonstra uma consulta para ${primary}; não há dados reais associados ao resultado.`; items=[['Local ou tema',primary],['Categoria',secondary||'Geral'],['Situação','Dados demonstrativos']]; }
    ui.output.textContent=output; ui.detail.textContent=detail;
    const fragment=document.createDocumentFragment(); for(const [label,value] of items){const card=document.createElement('div'),name=document.createElement('span'),content=document.createElement('strong');card.className='metric';name.textContent=label;content.textContent=value;card.append(name,content);fragment.append(card);} ui.metrics.replaceChildren(fragment);ui.result.classList.add('show');
  });
})();
