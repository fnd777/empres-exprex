import { GoogleGenAI } from "@google/genai";
import { ClientLoan } from "../types";

const apiKey = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey });

export const generateLoanContract = async (loan: ClientLoan): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const installmentValue = loan.installments.length > 0 ? loan.installments[0].amount.toFixed(2) : "0.00";

    const prompt = `
      Atue como um advogado especialista em contratos financeiros.
      Gere um contrato de empréstimo (Nota Promissória Simples) formal e válido no Brasil para os seguintes dados:
      
      Credor: Gestor de Empréstimos S.A.
      Devedor: ${loan.name}
      CPF: ${loan.cpf}
      RG: ${loan.rg}
      Endereço: ${loan.address}
      
      Valor do Empréstimo (Principal): R$ ${loan.originalAmount.toFixed(2)}
      Valor Total a Pagar (com juros): R$ ${loan.totalAmount.toFixed(2)}
      Taxa de Juros: ${loan.interestRate}%
      Data do Empréstimo: ${loan.loanDate}
      
      Forma de Pagamento: ${loan.paymentPlan}
      Número de Parcelas: ${loan.numberOfInstallments}
      Valor da Parcela: R$ ${installmentValue}
      
      O contrato deve ser claro, direto, conter cláusulas de inadimplência, detalhamento das parcelas e foro. Use formatação Markdown para títulos e negrito.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Não foi possível gerar o contrato.";
  } catch (error) {
    console.error("Error generating contract:", error);
    return "Erro ao conectar com o serviço de IA. Verifique sua chave API.";
  }
};

export const analyzeCreditRisk = async (loan: ClientLoan): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Atue como um analista de risco de crédito sênior.
      Analise os dados deste empréstimo e forneça um parecer curto (máximo 150 palavras) sobre o perfil da operação.
      
      Cliente: ${loan.name}
      Valor: R$ ${loan.originalAmount}
      Total a Pagar: R$ ${loan.totalAmount}
      Juros: ${loan.interestRate}%
      Parcelas: ${loan.numberOfInstallments}x de R$ ${(loan.totalAmount / loan.numberOfInstallments).toFixed(2)} (${loan.paymentPlan})
      
      Pontos para abordar:
      1. A taxa de juros está adequada para a frequência de pagamento e prazo?
      2. Dicas de cobrança preventiva baseada no perfil.
      3. Nível de risco estimado (Baixo, Médio, Alto).
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Não foi possível analisar o risco.";
  } catch (error) {
    console.error("Error analyzing risk:", error);
    return "Erro na análise de risco.";
  }
};