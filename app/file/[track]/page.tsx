import { notFound } from "next/navigation";
import { jsQuestions } from "@/data/questions/js";
import { reactQuestions } from "@/data/questions/react";
import { typescriptQuestions } from "@/data/questions/typescript";
import { htmlQuestions } from "@/data/questions/html";
import { cssQuestions } from "@/data/questions/css";
import { browserQuestions } from "@/data/questions/browser";
import { nodeQuestions } from "@/data/questions/node";
import { dockerQuestions } from "@/data/questions/docker";
import { BankView } from "@/components/BankView";

const FILES = {
  js: { label: "The JS File", fileNo: "01", questions: jsQuestions },
  react: { label: "The React File", fileNo: "02", questions: reactQuestions },
  typescript: { label: "The TypeScript File", fileNo: "03", questions: typescriptQuestions },
  html: { label: "The HTML File", fileNo: "04", questions: htmlQuestions },
  css: { label: "The CSS File", fileNo: "05", questions: cssQuestions },
  browser: { label: "The Browser File", fileNo: "06", questions: browserQuestions },
  node: { label: "The Node.js File", fileNo: "07", questions: nodeQuestions },
  docker: { label: "The Docker File", fileNo: "19", questions: dockerQuestions },
} as const;

type Track = keyof typeof FILES;

export function generateStaticParams() {
  return Object.keys(FILES).map((track) => ({ track }));
}

export default async function FilePage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;

  if (!(track in FILES)) notFound();

  const { label, fileNo, questions } = FILES[track as Track];

  return (
    <BankView
      track={track as Track}
      questions={questions}
      label={label}
      fileNo={fileNo}
    />
  );
}
