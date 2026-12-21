import { z } from "zod";

const texto = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, "Preencha este campo.")
    .max(max, `Use até ${max} caracteres.`)
    .refine(
      (v) => !/\[[^\]]+\]/.test(v),
      "Substitua os marcadores entre colchetes.",
    );
export const telefone = texto(1, 30).refine(
  (v) =>
    /^(?:\+?55)?\s*\(?[1-9][0-9]\)?[\s.-]*(?:9[\s.-]*)?[0-9]{4}[\s.-]*[0-9]{4}$/.test(
      v,
    ),
  "Informe DDD e telefone válido.",
);
export const briefingSchema = z
  .object({
    titulo: texto(1, 160),
    descricao: texto(1, 10000),
    porta_voz: texto(1, 160),
    telefone,
    tipo: z.enum(["evento", "informacao"]),
    data_evento: z.string().optional().default(""),
    local_evento: texto(0, 300).optional().default(""),
    justificativa: texto(0, 2000).optional().default(""),
  })
  .superRefine((v, ctx) => {
    if (v.tipo === "evento") {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(v.data_evento) ||
        Number.isNaN(Date.parse(v.data_evento)) ||
        new Date(`${v.data_evento}T12:00:00Z`).toISOString().slice(0, 10) !==
          v.data_evento
      )
        ctx.addIssue({
          code: "custom",
          path: ["data_evento"],
          message: "Informe uma data válida.",
        });
      if (!v.local_evento)
        ctx.addIssue({
          code: "custom",
          path: ["local_evento"],
          message: "Informe o local.",
        });
    }
  });
export const mensagemSchema = texto(1, 2000);
export const linkSchema = z
  .string()
  .trim()
  .max(2000)
  .url("Informe uma URL completa.")
  .refine((v) => {
    try {
      const u = new URL(v);
      return (
        ["http:", "https:"].includes(u.protocol) && !u.username && !u.password
      );
    } catch {
      return false;
    }
  }, "Use um link http ou https sem credenciais.");
export type Briefing = z.infer<typeof briefingSchema>;
