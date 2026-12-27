import Section from "@/components/Section";import {cards} from "@/lib/content";
import CardMaker from "@/components/CardMaker";
import ReportCards from "@/components/ReportCards";
export default function Page(){return <Section titleKey="sec.cards.t" subKey="sec.cards.s" items={cards} tool={<><ReportCards/><CardMaker/></>}/> }
