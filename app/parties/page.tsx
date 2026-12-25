import Section from "@/components/Section";import {parties} from "@/lib/content";
import PartyBuilder from "@/components/PartyBuilder";
export default function Page(){return <Section titleKey="sec.parties.t" subKey="sec.parties.s" items={parties} tool={<PartyBuilder/>}/> }
