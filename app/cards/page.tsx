import Section from "@/components/Section";import {cards} from "@/lib/content";
import CardMaker from "@/components/CardMaker";
export default function Page(){return <Section titleKey="sec.cards.t" subKey="sec.cards.s" items={cards} tool={<CardMaker/>}/> }
