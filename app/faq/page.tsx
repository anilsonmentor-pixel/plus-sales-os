import Link from "next/link";
const questions = [
 ["O que é o Sellmore?","Uma plataforma de gestão empresarial para contactos, oportunidades, projectos e tarefas."],
 ["Como entro na minha conta?","Utilize a página de início de sessão e as opções de acesso disponíveis."],
 ["Como adiciono um contacto?","Entre no espaço de trabalho e abra a secção de contactos."],
 ["Como funcionam os cookies?","Os cookies essenciais mantêm a sessão. A medição e a publicidade são opcionais e dependem da sua escolha."],
 ["Como altero as minhas escolhas de cookies?","Utilize o botão Cookies no canto inferior esquerdo da página."],
 ["Como configuro a aparência?","No espaço de trabalho, consulte as definições disponíveis para a organização."]
];
export default function FAQ(){return <main style={{maxWidth:820,margin:"0 auto",padding:"48px 20px"}}><Link href="/">← Voltar ao início</Link><h1>Perguntas frequentes</h1><p>Respostas às dúvidas mais comuns sobre o Sellmore.</p>{questions.map(([q,a])=><details key={q} style={{border:"1px solid #ddd",borderRadius:16,padding:18,margin:"12px 0"}}><summary style={{cursor:"pointer",fontWeight:600}}>{q}</summary><p>{a}</p></details>)}</main>}
