/**
 * Contatos de emergência e serviços úteis de São Miguel do Gostoso (/contatos).
 *
 * FONTE ÚNICA: o par Balaio-Memoria/relatorios/vive-gostoso-contatos-emergencia-2026-12-10.md e .json
 * (seções 1 a 5), com as fontes oficiais lidas em 09/12/2026. Nada aqui vem de outro lugar.
 *
 * Regras desta lista (pedido do Victor, 09/12/2026):
 * - Entra só o confirmado. Cada linha leva o link da fonte oficial e a data da leitura.
 * - Número copiado da fonte sem mudar um dígito. Número, endereço e e-mail são escritos UMA vez,
 *   fora dos textos por idioma, para as três línguas mostrarem exatamente o mesmo dado.
 * - O que a fonte não publica não vira número: farmácia de plantão, caixa eletrônico, Conselho
 *   Tutelar, telefone da 89ª DP e da 3ª CIPM, Defesa Civil municipal, serviço marítimo e atendimento
 *   em outro idioma. No lugar, uma linha de saída (190, 193, Disque 100 ou a prefeitura).
 * - Serviço marítimo fica de fora. Nenhuma promessa de atendimento em inglês ou espanhol.
 * - Ninguém foi contatado para montar esta página.
 *
 * Para atualizar: refazer o relatório com nova leitura das fontes e trocar DATA_LEITURA junto.
 */

export type Idioma = 'pt' | 'en' | 'es'
type Texto = Record<Idioma, string>

/** Data em que as fontes oficiais foram lidas (relatório de 09/12/2026). */
export const DATA_LEITURA = '2026-12-09'

export type Fonte = { url: string; rotulo: string; nota?: Texto }

export type Contato = {
  id: string
  nome: Texto
  /** O que atende, ou a orientação de saída quando a fonte não publica o número. */
  uso?: Texto
  /** Número curto nacional (190, 192...). */
  curto?: string
  /** Telefones exatamente como a fonte publica; com rótulo quando a linha tem mais de um órgão. */
  telefones?: Array<string | { numero: string; rotulo: Texto }>
  emails?: string[]
  endereco?: string
  /** Endereço não publicado ou a confirmar: texto de saída no lugar do vazio. */
  enderecoSaida?: Texto
  /** Telefone não publicado: texto de saída no lugar do vazio. */
  telefoneSaida?: Texto
  fontes: Fonte[]
}

export type Secao = { id: string; titulo: Texto; intro?: Texto; contatos: Contato[]; notas?: Texto[] }

const PREFEITURA_TEL = '(84) 3263-4181'

const F = {
  cbm193: { url: 'https://www.cbm.rn.gov.br/postagem/em-caso-de-emergencia-ligue-193/', rotulo: 'cbm.rn.gov.br' },
  cbmEstrutura: { url: 'https://www.cbm.rn.gov.br/postagem/estrutura/', rotulo: 'cbm.rn.gov.br' },
  cbmContatos: { url: 'https://www.cbm.rn.gov.br/postagem/contatos/', rotulo: 'cbm.rn.gov.br' },
  samu: { url: 'https://www.gov.br/saude/pt-br/composicao/saes/samu-192', rotulo: 'gov.br/saude' },
  disque100: { url: 'https://www.gov.br/pt-br/servicos/denunciar-violacao-de-direitos-humanos', rotulo: 'gov.br' },
  ligue180: { url: 'https://www.gov.br/mulheres/pt-br/ligue180', rotulo: 'gov.br/mulheres' },
  pm: { url: 'https://www.pm.rn.gov.br/postagem/unidades-operacionais/', rotulo: 'pm.rn.gov.br' },
  pcInterior: { url: 'https://www.policiacivil.rn.gov.br/postagem/delegacias-regional-e-interior/', rotulo: 'policiacivil.rn.gov.br' },
  pcDeam: {
    url: 'https://www.policiacivil.rn.gov.br/postagem/delegacias-da-mulher-e-de-protecao-a-grupos-em-situacao-de-vulnerabilidade/',
    rotulo: 'policiacivil.rn.gov.br',
  },
  prefeituraContatos: { url: 'https://site.saomigueldogostoso.rn.gov.br/Contatos', rotulo: 'saomigueldogostoso.rn.gov.br' },
  prefeituraSaude: { url: 'https://site.saomigueldogostoso.rn.gov.br/secretaria/secretaria-de-saude', rotulo: 'saomigueldogostoso.rn.gov.br' },
  prefeituraGabinete: { url: 'https://site.saomigueldogostoso.rn.gov.br/secretaria/chefia-de-gabinete', rotulo: 'saomigueldogostoso.rn.gov.br' },
  prefeituraTurismo: { url: 'https://site.saomigueldogostoso.rn.gov.br/secretaria/secretaria-de-turismo', rotulo: 'saomigueldogostoso.rn.gov.br' },
  prefeituraSemthas: {
    url: 'https://site.saomigueldogostoso.rn.gov.br/secretaria/secretaria-municipal-de-trabalho-habitacao-e-assistencia-social',
    rotulo: 'saomigueldogostoso.rn.gov.br',
  },
  mreHonorarios: {
    url: 'https://www.gov.br/mre/pt-br/assuntos/cerimonial/privilegios-e-imunidades/servicos/consulados-honorarios-16-out-26.pdf',
    rotulo: 'gov.br/mre',
    nota: { pt: 'lista de 16/10/2026', en: 'list of 16 Oct 2026', es: 'lista del 16/10/2026' },
  },
  mreCarreira: {
    url: 'https://www.gov.br/mre/pt-br/assuntos/cerimonial/privilegios-e-imunidades/servicos/embaixadas-e-consulados-de-carreira-nov-2026.pdf',
    rotulo: 'gov.br/mre',
    nota: { pt: 'lista de novembro de 2026', en: 'list of November 2026', es: 'lista de noviembre de 2026' },
  },
} satisfies Record<string, Fonte>

const CNES_NOTA: Texto = { pt: 'base do CNES de 03/09/2025', en: 'CNES database of 3 Sep 2025', es: 'base del CNES del 03/09/2025' }
const cnes = (id: string): Fonte => ({ url: `https://apidadosabertos.saude.gov.br/cnes/estabelecimentos/${id}`, rotulo: 'CNES, Ministério da Saúde', nota: CNES_NOTA })

export const SECOES: Secao[] = [
  {
    id: 'emergencia',
    titulo: { pt: 'Emergência: ligue de graça', en: 'Emergency: free calls', es: 'Emergencia: llamada gratuita' },
    intro: {
      pt: 'Valem em todo o Brasil, de fixo e de celular. Em risco de vida, diga o endereço e um ponto de referência.',
      en: 'They work anywhere in Brazil, from landlines and mobile phones. If a life is at risk, give the address and a landmark.',
      es: 'Funcionan en todo Brasil, desde teléfono fijo y celular. Si hay riesgo de vida, diga la dirección y un punto de referencia.',
    },
    contatos: [
      {
        id: 'policia-militar',
        curto: '190',
        nome: { pt: 'Polícia Militar', en: 'Military Police', es: 'Policía Militar' },
        uso: {
          pt: 'Crime, assalto, perturbação do sossego, risco imediato.',
          en: 'Crime, robbery, public disturbance, immediate danger.',
          es: 'Delito, asalto, alteración del orden, riesgo inmediato.',
        },
        fontes: [F.cbm193],
      },
      {
        id: 'samu',
        curto: '192',
        nome: { pt: 'SAMU', en: 'SAMU (ambulance)', es: 'SAMU (ambulancia)' },
        uso: {
          pt: 'Urgência clínica: mal súbito, dor no peito, AVC, falta de ar, parto com risco. Não leva paciente a consulta nem a exame.',
          en: 'Medical emergency: sudden illness, chest pain, stroke, shortness of breath, high-risk childbirth. It does not take patients to appointments or tests.',
          es: 'Urgencia médica: malestar súbito, dolor en el pecho, ACV, falta de aire, parto con riesgo. No lleva pacientes a consultas ni a exámenes.',
        },
        fontes: [F.samu],
      },
      {
        id: 'bombeiros',
        curto: '193',
        nome: { pt: 'Corpo de Bombeiros', en: 'Fire Department', es: 'Bomberos' },
        uso: {
          pt: 'Incêndio, afogamento, resgate em altura ou área de difícil acesso, vazamento de gás, queda de árvore, animal em risco.',
          en: 'Fire, drowning, rescue at height or in hard-to-reach areas, gas leak, fallen tree, animal in danger.',
          es: 'Incendio, ahogamiento, rescate en altura o en zona de difícil acceso, fuga de gas, caída de árbol, animal en riesgo.',
        },
        fontes: [F.cbm193],
      },
      {
        id: 'disque-100',
        curto: '100',
        nome: { pt: 'Disque Direitos Humanos', en: 'Human Rights Hotline (Disque 100)', es: 'Línea de Derechos Humanos (Disque 100)' },
        uso: {
          pt: 'Violação de direitos humanos, 24 horas, inclusive fim de semana e feriado. Aceita denúncia anônima.',
          en: 'Human rights violations, 24 hours, including weekends and holidays. Anonymous reports accepted.',
          es: 'Violación de derechos humanos, 24 horas, incluso fines de semana y feriados. Acepta denuncia anónima.',
        },
        fontes: [F.disque100],
      },
      {
        id: 'ligue-180',
        curto: '180',
        nome: { pt: 'Central de Atendimento à Mulher', en: "Women's Helpline (Ligue 180)", es: 'Central de Atención a la Mujer (Ligue 180)' },
        uso: {
          pt: 'Orientação e denúncia de violência contra a mulher, 24 horas. Em risco de vida, ligue 190 primeiro.',
          en: 'Guidance and reports of violence against women, 24 hours. If a life is at risk, call 190 first.',
          es: 'Orientación y denuncia de violencia contra la mujer, 24 horas. Si hay riesgo de vida, llame primero al 190.',
        },
        fontes: [F.ligue180],
      },
    ],
  },
  {
    id: 'saude',
    titulo: { pt: 'Saúde', en: 'Health', es: 'Salud' },
    intro: {
      pt: 'Não há UPA nem hospital em São Miguel do Gostoso. Em urgência com risco de vida, ligue 192.',
      en: 'There is no emergency care unit (UPA) or hospital in São Miguel do Gostoso. In a life-threatening emergency, call 192.',
      es: 'No hay UPA ni hospital en São Miguel do Gostoso. En una urgencia con riesgo de vida, llame al 192.',
    },
    contatos: [
      {
        id: 'unidade-mista',
        nome: { pt: 'Unidade Mista Dr. Ricardo Simione', en: 'Unidade Mista Dr. Ricardo Simione (health unit)', es: 'Unidade Mista Dr. Ricardo Simione (unidad de salud)' },
        uso: {
          pt: '24 horas, turnos manhã, tarde e noite. Ambulatório pelo SUS.',
          en: '24 hours, morning, afternoon and night shifts. Outpatient care through SUS, the public health system.',
          es: '24 horas, turnos de mañana, tarde y noche. Atención ambulatoria por el SUS, el sistema público de salud.',
        },
        endereco: 'Av. dos Arrecifes, 1619, Centro, CEP 59585-000',
        telefones: ['(84) 3263-4968'],
        emails: ['secsaudesmg@gmail.com'],
        fontes: [cnes('2473666')],
      },
      {
        id: 'secretaria-saude',
        nome: { pt: 'Secretaria Municipal de Saúde', en: 'Municipal Health Department', es: 'Secretaría Municipal de Salud' },
        endereco: 'Av. dos Arrecifes, 1619, Centro',
        telefones: ['(84) 99706-4975'],
        emails: ['saude@saomigueldogostoso.rn.gov.br'],
        fontes: [F.prefeituraSaude],
      },
      {
        id: 'hospital-joao-camara',
        nome: {
          pt: 'Hospital Regional de João Câmara (referência, estadual)',
          en: 'Hospital Regional de João Câmara (regional reference, state-run)',
          es: 'Hospital Regional de João Câmara (referencia, estatal)',
        },
        uso: { pt: '24 horas, com centro cirúrgico.', en: '24 hours, with an operating room.', es: '24 horas, con quirófano.' },
        endereco: 'Rua Jerônimo Câmara, s/n, Bela Vista, João Câmara, CEP 59550-000',
        telefoneSaida: {
          pt: 'Telefone não publicado na fonte. Em urgência, 192.',
          en: 'Phone not published by the source. In an emergency, 192.',
          es: 'Teléfono no publicado en la fuente. En una urgencia, 192.',
        },
        fontes: [cnes('2474751')],
      },
      {
        id: 'hospital-touros',
        nome: {
          pt: 'Hospital Ministro Paulo de Almeida Machado (Touros, municipal)',
          en: 'Hospital Ministro Paulo de Almeida Machado (Touros, municipal)',
          es: 'Hospital Ministro Paulo de Almeida Machado (Touros, municipal)',
        },
        uso: { pt: '24 horas.', en: '24 hours.', es: '24 horas.' },
        endereco: 'Av. Adriana Dantas Ribeiro, s/n, Centro, Touros, CEP 59584-000',
        telefoneSaida: {
          pt: 'Telefone não publicado na fonte. Em urgência, 192.',
          en: 'Phone not published by the source. In an emergency, 192.',
          es: 'Teléfono no publicado en la fuente. En una urgencia, 192.',
        },
        fontes: [cnes('2593874')],
      },
      {
        id: 'farmacia-plantao',
        nome: { pt: 'Farmácia de plantão', en: 'On-duty pharmacy', es: 'Farmacia de turno' },
        uso: {
          pt: 'Não há lista oficial publicada. Confirme na prefeitura.',
          en: 'No official list is published. Check with the city hall.',
          es: 'No hay lista oficial publicada. Confirme en la alcaldía.',
        },
        telefones: [PREFEITURA_TEL],
        fontes: [F.prefeituraContatos],
      },
    ],
  },
  {
    id: 'seguranca',
    titulo: { pt: 'Polícia, bombeiros e proteção', en: 'Police, fire service and protection', es: 'Policía, bomberos y protección' },
    contatos: [
      {
        id: 'delegacia-89',
        nome: {
          pt: 'Polícia Civil, 89ª Delegacia de Polícia (São Miguel do Gostoso)',
          en: 'Civil Police, 89th Police Station (São Miguel do Gostoso)',
          es: 'Policía Civil, 89ª Comisaría (São Miguel do Gostoso)',
        },
        endereco: 'Rua Tubarões, s/n, Centro, São Miguel do Gostoso',
        curto: '190',
        telefoneSaida: {
          pt: 'O telefone da delegacia não é publicado. Ligue 190.',
          en: 'The station phone is not published. Call 190.',
          es: 'El teléfono de la comisaría no se publica. Llame al 190.',
        },
        fontes: [F.pcInterior],
      },
      {
        id: 'cipm-3',
        nome: {
          pt: 'Polícia Militar, 3ª Companhia Independente (São Miguel)',
          en: 'Military Police, 3rd Independent Company (São Miguel)',
          es: 'Policía Militar, 3ª Compañía Independiente (São Miguel)',
        },
        curto: '190',
        telefoneSaida: {
          pt: 'Endereço e telefone não publicados. Ligue 190.',
          en: 'Address and phone not published. Call 190.',
          es: 'Dirección y teléfono no publicados. Llame al 190.',
        },
        fontes: [F.pm],
      },
      {
        id: 'cipm-12',
        nome: {
          pt: 'Polícia Militar, 12ª CIPM (Touros), cobre o litoral norte',
          en: 'Military Police, 12th CIPM (Touros), covers the north coast',
          es: 'Policía Militar, 12ª CIPM (Touros), cubre el litoral norte',
        },
        endereco: 'Rua Adriana Dantas Ribeiro, s/n, Touros',
        telefones: ['(84) 99128-1799'],
        emails: ['pelotaodetouros@gmail.com'],
        fontes: [F.pm],
      },
      {
        id: 'deam-ceara-mirim',
        nome: {
          pt: 'Delegacia da Mulher mais próxima: DEAM Ceará-Mirim',
          en: "Nearest women's police station: DEAM Ceará-Mirim",
          es: 'Comisaría de la Mujer más cercana: DEAM Ceará-Mirim',
        },
        uso: {
          pt: 'Não há Delegacia da Mulher em São Miguel do Gostoso.',
          en: "There is no women's police station in São Miguel do Gostoso.",
          es: 'No hay Comisaría de la Mujer en São Miguel do Gostoso.',
        },
        endereco: 'Central do Cidadão, Rua Itajagre, 82, Ceará-Mirim',
        telefones: ['(84) 98660-3807'],
        fontes: [F.pcDeam],
      },
      {
        id: 'bombeiros-litoral-norte',
        nome: {
          pt: 'Corpo de Bombeiros: cobertura do Litoral Norte',
          en: 'Fire Department: north coast coverage',
          es: 'Bomberos: cobertura del Litoral Norte',
        },
        uso: {
          pt: 'Não há unidade em São Miguel do Gostoso. Atende a Unidade de São Gonçalo do Amarante (2º SGB/1º GBM). Emergência: 193.',
          en: 'There is no unit in São Miguel do Gostoso. Coverage comes from the São Gonçalo do Amarante unit (2º SGB/1º GBM). Emergency: 193.',
          es: 'No hay unidad en São Miguel do Gostoso. Atiende la Unidad de São Gonçalo do Amarante (2º SGB/1º GBM). Emergencia: 193.',
        },
        endereco: 'Rodovia BR-101, lote 3010, São Gonçalo do Amarante',
        curto: '193',
        telefones: [
          {
            numero: '(84) 98138-5003',
            rotulo: {
              pt: 'Comando Operacional/COBM Área Metropolitana',
              en: 'Operational Command/COBM Metropolitan Area',
              es: 'Comando Operacional/COBM Área Metropolitana',
            },
          },
        ],
        fontes: [F.cbmEstrutura, F.cbmContatos],
      },
      {
        id: 'defesa-civil',
        nome: { pt: 'Defesa Civil', en: 'Civil Defense', es: 'Defensa Civil' },
        uso: {
          pt: 'A Defesa Civil municipal não publica contato. Em emergência, 193.',
          en: 'The municipal Civil Defense does not publish a contact. In an emergency, 193.',
          es: 'La Defensa Civil municipal no publica contacto. En una emergencia, 193.',
        },
        curto: '193',
        telefones: [
          {
            numero: '(84) 98129-3686',
            rotulo: { pt: 'Defesa Civil estadual (CGEDC)', en: 'State Civil Defense (CGEDC)', es: 'Defensa Civil estatal (CGEDC)' },
          },
        ],
        fontes: [F.cbmContatos],
      },
      {
        id: 'conselho-tutelar',
        nome: { pt: 'Conselho Tutelar', en: 'Child Protection Council (Conselho Tutelar)', es: 'Consejo Tutelar' },
        uso: {
          pt: 'Criança ou adolescente em risco imediato: 190. Violação de direitos: Disque 100.',
          en: 'Child or teenager in immediate danger: 190. Rights violations: Disque 100.',
          es: 'Niño o adolescente en riesgo inmediato: 190. Violación de derechos: Disque 100.',
        },
        enderecoSaida: {
          pt: 'Endereço a confirmar na prefeitura, (84) 3263-4181.',
          en: 'Address to be confirmed with the city hall, (84) 3263-4181.',
          es: 'Dirección a confirmar en la alcaldía, (84) 3263-4181.',
        },
        fontes: [F.disque100, F.prefeituraContatos],
      },
    ],
  },
  {
    id: 'prefeitura',
    titulo: { pt: 'Prefeitura e serviços', en: 'City hall and public services', es: 'Alcaldía y servicios' },
    intro: {
      pt: 'Expediente: segunda a sexta, 7h30 às 11h30 e 13h30 às 17h30.',
      en: 'Office hours: Monday to Friday, 7:30 to 11:30 and 13:30 to 17:30.',
      es: 'Horario: lunes a viernes, 7:30 a 11:30 y 13:30 a 17:30.',
    },
    contatos: [
      {
        id: 'prefeitura',
        nome: { pt: 'Prefeitura', en: 'City hall (Prefeitura)', es: 'Alcaldía (Prefeitura)' },
        endereco: 'Av. dos Arrecifes, 1710, Centro, CEP 59585-000',
        telefones: [PREFEITURA_TEL],
        fontes: [F.prefeituraContatos],
      },
      {
        id: 'ouvidoria',
        nome: {
          pt: 'Ouvidoria e Serviço de Informação ao Cidadão',
          en: "Ombudsman and Citizen's Information Service",
          es: 'Defensoría y Servicio de Información al Ciudadano',
        },
        endereco: 'Rua dos Pescadores, 134, Centro, CEP 59585-000',
        telefones: [{ numero: '(84) 99190-8900', rotulo: { pt: 'WhatsApp', en: 'WhatsApp', es: 'WhatsApp' } }],
        fontes: [F.prefeituraContatos],
      },
      {
        id: 'gabinete',
        nome: { pt: 'Chefia de Gabinete', en: "Mayor's Chief of Staff", es: 'Jefatura de Gabinete' },
        endereco: 'Av. dos Arrecifes, 1710, Centro',
        telefones: ['(84) 99147-1465'],
        emails: ['gabinete@saomigueldogostoso.rn.gov.br'],
        fontes: [F.prefeituraGabinete],
      },
      {
        id: 'turismo',
        nome: { pt: 'Secretaria de Turismo', en: 'Tourism Department', es: 'Secretaría de Turismo' },
        endereco: 'Av. dos Arrecifes, 1710, Centro',
        telefones: ['(84) 98125-0365'],
        emails: ['contato@saomigueldogostoso.rn.gov.br'],
        fontes: [F.prefeituraTurismo],
      },
      {
        id: 'semthas',
        nome: { pt: 'Assistência Social (SEMTHAS)', en: 'Social Assistance (SEMTHAS)', es: 'Asistencia Social (SEMTHAS)' },
        endereco: 'Rua Sarabonete, 01, Centro',
        telefones: ['(84) 99196-3658'],
        emails: ['smgsemthas@gmail.com'],
        fontes: [F.prefeituraSemthas],
      },
      {
        id: 'caixa-eletronico',
        nome: { pt: 'Caixa eletrônico e banco', en: 'ATM and bank', es: 'Cajero automático y banco' },
        uso: {
          pt: 'Não há lista oficial de qual banco tem terminal na cidade. Confirme na prefeitura.',
          en: 'There is no official list of which bank has an ATM in town. Check with the city hall.',
          es: 'No hay lista oficial de qué banco tiene cajero en la ciudad. Confirme en la alcaldía.',
        },
        telefones: [PREFEITURA_TEL],
        fontes: [F.prefeituraContatos],
      },
    ],
  },
  {
    id: 'consulados',
    titulo: { pt: 'Turista estrangeiro: consulados', en: 'Foreign visitors: consulates', es: 'Turista extranjero: consulados' },
    intro: {
      pt: 'Não há consulado em São Miguel do Gostoso. Os mais próximos são os consulados honorários de Natal.',
      en: 'There is no consulate in São Miguel do Gostoso. The nearest are the honorary consulates in Natal.',
      es: 'No hay consulado en São Miguel do Gostoso. Los más cercanos son los consulados honorarios de Natal.',
    },
    contatos: [
      {
        id: 'consulado-alemanha',
        nome: { pt: 'Alemanha, consulado honorário em Natal', en: 'Germany, honorary consulate in Natal', es: 'Alemania, consulado honorario en Natal' },
        endereco: 'Esplanada Silva Jardim, 4, 2º andar, Ribeira, Natal, CEP 59012-090',
        telefones: ['(84) 3222-3595'],
        emails: ['natal@hk-diplo.de'],
        fontes: [F.mreHonorarios],
      },
      {
        id: 'consulado-franca',
        nome: { pt: 'França, consulado honorário em Natal', en: 'France, honorary consulate in Natal', es: 'Francia, consulado honorario en Natal' },
        endereco: 'Rua Maria Auxiliadora, 776, Tirol, Natal, CEP 59014-500',
        telefones: ['(84) 99637-0034', '(84) 3217-4558'],
        emails: ['agenceconsulaire.natal@outlook.com'],
        fontes: [F.mreHonorarios],
      },
      {
        id: 'consulado-noruega',
        nome: { pt: 'Noruega, consulado honorário em Natal', en: 'Norway, honorary consulate in Natal', es: 'Noruega, consulado honorario en Natal' },
        endereco: 'Rua Dr. Carlos Passos, 1764, Tirol, Natal, CEP 59015-310',
        telefones: ['(84) 3211-6800'],
        emails: ['norwaynatal@hotmail.com'],
        fontes: [F.mreHonorarios],
      },
      {
        id: 'consulado-portugal',
        nome: { pt: 'Portugal, consulado honorário em Natal', en: 'Portugal, honorary consulate in Natal', es: 'Portugal, consulado honorario en Natal' },
        endereco: 'Rua Manuel Dantas, 433, Natal, CEP 59012-270',
        telefones: ['(84) 3215-0809'],
        emails: ['consuladodeportugal@suissecolor.com.br'],
        fontes: [F.mreHonorarios],
      },
      {
        id: 'consulados-recife',
        nome: { pt: 'Consulados de carreira em Recife', en: 'Career consulates in Recife', es: 'Consulados de carrera en Recife' },
        uso: {
          pt: 'Endereço e telefone de cada país estão na lista oficial do Itamaraty.',
          en: "Each country's address and phone are in the official list from Brazil's Foreign Ministry.",
          es: 'La dirección y el teléfono de cada país están en la lista oficial de la Cancillería de Brasil.',
        },
        fontes: [F.mreCarreira],
      },
    ],
    notas: [
      {
        pt: 'Os sites oficiais destes serviços publicam só em português.',
        en: 'The official websites of these services publish in Portuguese only.',
        es: 'Los sitios oficiales de estos servicios publican solo en portugués.',
      },
    ],
  },
]

/** Todos os telefones de dez dígitos que a página mostra, na forma em que a fonte publica. */
export function telefonesDaPagina(): string[] {
  return SECOES.flatMap((s) => s.contatos.flatMap((c) => (c.telefones ?? []).map(numeroDe)))
}

export function numeroDe(t: string | { numero: string }): string {
  return typeof t === 'string' ? t : t.numero
}

/** "(84) 3263-4181" vira "+558432634181" para o link tel:. O texto mostrado não muda. */
export function telHref(numero: string): string {
  const digitos = numero.replace(/\D/g, '')
  return digitos.length <= 3 ? `tel:${digitos}` : `tel:+55${digitos}`
}
