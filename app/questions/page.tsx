import Section from "@/components/Section";import {questions} from "@/lib/content";
import ExamBuilder from "@/components/ExamBuilder";
export default function Page(){return <Section titleKey="sec.questions.t" subKey="sec.questions.s" items={questions} tool={<ExamBuilder/>}/> }
