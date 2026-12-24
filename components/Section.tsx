import CardGrid from "./CardGrid";import type {Item} from "@/lib/content";
export default function Section({title,sub,items}:{title:string;sub:string;items:Item[]}){return <main className="wrap"><h1>{title}</h1><p className="sub">{sub}</p><CardGrid items={items}/></main>}
