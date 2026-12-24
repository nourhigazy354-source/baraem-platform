import type {Item} from "@/lib/content";
export default function CardGrid({items}:{items:Item[]}){return <div className="grid">{items.map(i=><a key={i.title} className="card" href={i.href}><div className="emoji">{i.emoji}</div>{i.tag&&<span className="tag">{i.tag}</span>}<h3>{i.title}</h3><p>{i.desc}</p><span className="btn">افتحي ←</span></a>)}</div>}
