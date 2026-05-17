export const calculateFeeDetails = (admissionDateStr: string, monthlyFee: number, admissionFee: number) => {
  const admissionDate = new Date(admissionDateStr);
  if (isNaN(admissionDate.getTime())) {
    return {
      admissionFee,
      proRatedMonthlyFee: monthlyFee,
      daysRemaining: 30,
      totalInitialDues: admissionFee + monthlyFee,
      monthName: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date())
    };
  }

  const day = admissionDate.getDate();
  const daysRemaining = Math.max(0, Math.min(30, 30 - day + 1));
  const proRatedMonthlyFee = Math.round((monthlyFee / 30) * daysRemaining);
  const totalInitialDues = admissionFee + proRatedMonthlyFee;
  
  // Add 12 hours to avoid timezone shifts pushing to previous month
  const adjustedDate = new Date(admissionDate.getTime() + 12 * 60 * 60 * 1000);
  const monthName = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(adjustedDate);

  return {
    admissionFee,
    proRatedMonthlyFee,
    daysRemaining,
    totalInitialDues,
    monthName
  };
};
