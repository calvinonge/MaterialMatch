// Shared public labels only. Private collection directions stay on the server.
export const workshops: Record<string, { name: string; area: string }> = {
  supplier: { name: 'Ply & Pin Workshop', area: 'Kallang' },
  supplier2: { name: 'Stillgrain Furniture', area: 'Ubi' },
  supplier3: { name: 'Foldline Garments', area: 'Geylang' },
  supplier4: { name: 'Margin Press', area: 'Tai Seng' },
  supplier5: { name: 'Threadleaf Bindery', area: 'Queenstown' },
  supplier6: { name: 'Rain Tree Joinery', area: 'Sungei Kadut' },
  supplier7: { name: 'Corner Cut Studio', area: 'Woodlands' },
  supplier8: { name: 'Bench No. 8', area: 'Eunos' },
  supplier9: { name: 'Daybreak Tailoring', area: 'Joo Chiat' },
  supplier10: { name: 'Darn & Drape', area: 'Bukit Merah' },
  supplier11: { name: 'Half Yard Studio', area: 'Bendemeer' },
  supplier12: { name: 'Hemline Costumes', area: 'Lavender' },
  supplier13: { name: 'Little Kite Print', area: 'Kampong Ubi' },
  supplier14: { name: 'Folio & Fibre', area: 'Toa Payoh' },
  supplier15: { name: 'Flatpack Works', area: 'Jurong East' },
}

export const demoAccounts: Record<string, string> = {
  buyer: 'Buyer',
  buyer2: 'Second buyer',
  buyer3: 'Buyer · Sample pickup history',
  ...Object.fromEntries(Object.entries(workshops).map(([id, { name }]) => [id, 'Supplier · ' + name])),
}
