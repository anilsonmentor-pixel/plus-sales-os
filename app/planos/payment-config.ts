export type PaidPlanKey = "starter" | "growth" | "scale";

export const paidPlans: Array<{key:PaidPlanKey;name:string;description:string;envKey:string}> = [
  {key:"starter",name:"Starter",description:"Ferramentas essenciais para organizar a operação comercial.",envKey:"PAYMENT_PLAN_STARTER_AOA"},
  {key:"growth",name:"Growth",description:"Mais capacidade para gerir clientes, vendas e crescimento.",envKey:"PAYMENT_PLAN_GROWTH_AOA"},
  {key:"scale",name:"Scale",description:"Recursos avançados para operações em expansão.",envKey:"PAYMENT_PLAN_SCALE_AOA"},
];

export function getPlanPrice(key: PaidPlanKey): number | null {
  const plan=paidPlans.find(item=>item.key===key);
  if(!plan) return null;
  const raw=process.env[plan.envKey];
  if(!raw) return null;
  const amount=Number(raw);
  return Number.isFinite(amount)&&amount>0?amount:null;
}

export function getPaymentDetails() {
  return {
    expressPhone:process.env.PAYMENT_MULTICAIXA_PHONE ?? "",
    expressName:process.env.PAYMENT_MULTICAIXA_HOLDER ?? "",
    iban:process.env.PAYMENT_BANK_IBAN ?? "",
    bank:process.env.PAYMENT_BANK_NAME ?? "",
    holder:process.env.PAYMENT_BANK_HOLDER ?? "",
  };
}
