export function framesForPage(frames=[],page='main'){
 return frames.filter(frame=>frame.page===page);
}

export function activeFrameForPage(frames=[],page='main',selected=''){
 const candidates=framesForPage(frames,page);
 return candidates.find(frame=>frame.id===selected)||candidates[0]||null;
}

export function activeFramesForPage(frames=[],page='main',selected=''){
 const active=activeFrameForPage(frames,page,selected);
 return active?[active]:[];
}

const moduleNames={painel:'Painel',login:'Login',cadastro:'Cadastro',academico:'Gestão acadêmica',agenda:'Agenda',avaliacoes:'Avaliações',aprovacao_questoes:'Questões',questoes:'Questões',componentes_pedagogicos:'Componentes pedagógicos',configuracoes:'Configurações',develop:'Desenvolvimento',exercicios:'Exercícios',materiais:'Materiais',modulos:'Gerenciamento',notificacoes:'Notificações',perfil:'Meu perfil',rede:'Rede de ensino',relatorios:'Relatórios',textos:'Textos',privacidade:'Institucional',termos:'Institucional',aluno:'Aluno'};
function moduleName(frame){let path=frame.route;try{path=path||new URL(frame.url).pathname;}catch{}const parts=String(path||frame.name||'').split('/').filter(Boolean),key=parts[0]==='painel'?(parts[1]||'painel'):parts[0]||'painel';return moduleNames[key]||decodeURIComponent(key).replace(/[-_]/g,' ').replace(/^./,letter=>letter.toLocaleUpperCase());}

export function groupedScreenOptions(pages=[],frames=[]){
 const pageGroups=pages.map(page=>({
  id:page.id,
  name:page.name,
  frames:framesForPage(frames,page.id)
 })).filter(group=>group.frames.length);
 if(pageGroups.length>1||pages.some(page=>page.routeGroup))return pageGroups;
 const groups=[];
 for(const frame of frames){const name=moduleName(frame);let group=groups.find(item=>item.name===name);if(!group)groups.push(group={id:'module:'+name,name,frames:[]});group.frames.push(frame);}
 return groups;
}
