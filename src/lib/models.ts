// All available models on Huawei MaaS (April 2026)
// Source: MaaS model catalog

export interface ModelInfo {
  id: string
  name: string
  vendor: string
  context: string
  tags: string[]
}

export const TEXT_MODELS: ModelInfo[] = [
  { id: 'DeepSeek-V3.1-128K',        name: 'DeepSeek-V3.1',           vendor: 'DeepSeek',  context: '128K', tags: ['Text', 'Function Call', 'Serverless'] },
  { id: 'GLM-5.1',                   name: 'GLM-5.1',                 vendor: 'Zhipu AI',  context: '198K', tags: ['Text', 'Function Call', 'Serverless', 'Code'] },
  { id: 'DeepSeek-V3.2',             name: 'DeepSeek-V3.2',           vendor: 'DeepSeek',  context: '160K', tags: ['Text', 'Function Call', 'Serverless'] },
  { id: 'GLM-5',                     name: 'GLM-5',                   vendor: 'Zhipu AI',  context: '198K', tags: ['Text', 'Function Call', 'Serverless'] },
  { id: 'Qwen3-32B-32K',             name: 'Qwen3-32B',               vendor: 'Qwen',      context: '32K',  tags: ['Text', 'Reason'] },
  { id: 'DeepSeek-V3.1-64K',         name: 'DeepSeek-V3.1 64K',       vendor: 'DeepSeek',  context: '64K',  tags: ['Text', 'Reason'] },
  { id: 'Qwen3-235B-A22B-64K',       name: 'Qwen3-235B-A22B',         vendor: 'Qwen',      context: '64K',  tags: ['Text', 'Reason'] },
  { id: 'DeepSeek-R1-32K',           name: 'DeepSeek-R1',             vendor: 'DeepSeek',  context: '32K',  tags: ['Text', 'Function Call'] },
  { id: 'DeepSeek-V3-64K',           name: 'DeepSeek-V3 64K',         vendor: 'DeepSeek',  context: '64K',  tags: ['Text', 'Function Call'] },
  { id: 'DeepSeek-V3',               name: 'DeepSeek-V3',             vendor: 'DeepSeek',  context: '128K', tags: ['Text', 'Function Call', 'Serverless'] },
  { id: 'Qwen3-4B-32K',              name: 'Qwen3-4B',                vendor: 'Qwen',      context: '32K',  tags: ['Text', 'Reason'] },
  { id: 'DeepSeek-R1-16K',           name: 'DeepSeek-R1 16K',         vendor: 'DeepSeek',  context: '16K',  tags: ['Text', 'Reason'] },
  { id: 'DeepSeek-R1-0528',          name: 'DeepSeek-R1-0528',        vendor: 'DeepSeek',  context: '128K', tags: ['Text', 'Function Call', 'Serverless'] },
  { id: 'QwQ-32B-16K',               name: 'QwQ-32B',                 vendor: 'Qwen',      context: '16K',  tags: ['Text', 'Reason'] },
  { id: 'DeepSeek-R1-8K',            name: 'DeepSeek-R1 8K',          vendor: 'DeepSeek',  context: '8K',   tags: ['Text', 'Reason'] },
  { id: 'DeepSeek-V3-32K',           name: 'DeepSeek-V3 32K',         vendor: 'DeepSeek',  context: '32K',  tags: ['Text', 'Function Call'] },
  { id: 'DeepSeek-R1-Distill-Qwen-32B-32K', name: 'R1-Distill-Qwen-32B', vendor: 'DeepSeek', context: '32K', tags: ['Text', 'Reason'] },
  { id: 'DeepSeek-R1-Distill-Qwen-14B-8K',  name: 'R1-Distill-Qwen-14B', vendor: 'DeepSeek', context: '8K',  tags: ['Text', 'Reason'] },
  { id: 'Qwen2.5-32B-64K',           name: 'Qwen2.5-32B',             vendor: 'Qwen',      context: '64K',  tags: ['Text'] },
  { id: 'Qwen3-8B-32K',              name: 'Qwen3-8B',                vendor: 'Qwen',      context: '32K',  tags: ['Text', 'Reason'] },
  { id: 'QwQ-32B-32K',               name: 'QwQ-32B 32K',             vendor: 'Qwen',      context: '32K',  tags: ['Text', 'Reason'] },
  { id: 'Qwen3-235B-A22B-32K',       name: 'Qwen3-235B-A22B 32K',     vendor: 'Qwen',      context: '32K',  tags: ['Text', 'Reason'] },
  { id: 'Deepseek-Coder-33B',        name: 'Deepseek-Coder-33B',      vendor: 'DeepSeek',  context: '4K',   tags: ['Text', 'Code'] },
]

export const IMAGE_MODEL = 'Qwen2.5-VL-7B-32K'

// Default models per feature
export const DEFAULT_CHAT_MODEL = 'DeepSeek-V3.2'
export const DEFAULT_CODE_MODEL = 'GLM-5.1'
