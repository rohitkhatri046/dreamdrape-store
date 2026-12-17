export default function Policy({title,content}:{title:string;content:string}) {
  return <main className="simple-page policy"><p>LEGAL</p><h1>{title}</h1><div>{content}</div></main>;
}
