/**
 * AI/ML tool catalog — 70+ tools across 9 categories.
 *
 * Each entry maps to a shields.io badge so the markdown generator can render
 * a colored logo badge just like the tech stack. The `logo` field is the
 * shields.io simple-icons slug; `color` is the brand hex (without #).
 *
 * Categories:
 *   1. Deep Learning
 *   2. LLM & GenAI
 *   3. Vector DBs
 *   4. MLOps
 *   5. Data
 *   6. Visualization
 *   7. Cloud AI
 *   8. Computer Vision
 *   9. NLP
 */

export type AiMlCategory =
  | 'Deep Learning'
  | 'LLM & GenAI'
  | 'Vector DBs'
  | 'MLOps'
  | 'Data'
  | 'Visualization'
  | 'Cloud AI'
  | 'Computer Vision'
  | 'NLP'

export interface AiMlItem {
  name: string
  /** shields.io simple-icons slug. */
  logo: string
  /** Brand color hex without leading #. */
  color: string
  /** Logo color override (defaults to white). */
  logoColor?: string
  category: AiMlCategory
}

export const AI_ML_CATALOG: AiMlItem[] = [
  // ── Deep Learning ──────────────────────────────────────────────
  { name: 'TensorFlow', logo: 'tensorflow', color: 'FF6F00', category: 'Deep Learning' },
  { name: 'PyTorch', logo: 'pytorch', color: 'EE4C2C', category: 'Deep Learning' },
  { name: 'Keras', logo: 'keras', color: 'D00000', category: 'Deep Learning' },
  { name: 'JAX', logo: 'jax', color: '9333EA', category: 'Deep Learning' },
  { name: 'MXNet', logo: 'apachemxnet', color: '0073A7', category: 'Deep Learning' },
  { name: 'Caffe', logo: 'caffe', color: '7B68BE', category: 'Deep Learning' },
  { name: 'ONNX', logo: 'onnx', color: '005CED', category: 'Deep Learning' },
  { name: 'fast.ai', logo: 'fastdotai', color: '2C3E50', category: 'Deep Learning' },
  { name: 'Hugging Face', logo: 'huggingface', color: 'FFD21E', logoColor: 'black', category: 'Deep Learning' },
  { name: 'Apple MLX', logo: 'apple', color: '000000', category: 'Deep Learning' },

  // ── LLM & GenAI ────────────────────────────────────────────────
  { name: 'OpenAI', logo: 'openai', color: '412991', category: 'LLM & GenAI' },
  { name: 'Anthropic', logo: 'anthropic', color: 'D97757', category: 'LLM & GenAI' },
  { name: 'LangChain', logo: 'langchain', color: '1C3C3C', category: 'LLM & GenAI' },
  { name: 'LlamaIndex', logo: 'llamaindex', color: '5B4F9F', category: 'LLM & GenAI' },
  { name: 'Ollama', logo: 'ollama', color: '000000', category: 'LLM & GenAI' },
  { name: 'Cohere', logo: 'cohere', color: '39594D', category: 'LLM & GenAI' },
  { name: 'Mistral AI', logo: 'mistralai', color: 'FF7000', category: 'LLM & GenAI' },
  { name: 'vLLM', logo: 'python', color: '3776AB', category: 'LLM & GenAI' },
  { name: 'Guidance', logo: 'microsoft', color: '5E5E5E', category: 'LLM & GenAI' },
  { name: 'Haystack', logo: 'python', color: '1F2C38', category: 'LLM & GenAI' },
  { name: 'Llama', logo: 'meta', color: '0467DF', category: 'LLM & GenAI' },
  { name: 'Gemini', logo: 'google', color: '4285F4', category: 'LLM & GenAI' },

  // ── Vector DBs ─────────────────────────────────────────────────
  { name: 'Pinecone', logo: 'pinecone', color: '000000', category: 'Vector DBs' },
  { name: 'Weaviate', logo: 'weaviate', color: '0B0B0B', category: 'Vector DBs' },
  { name: 'Milvus', logo: 'milvus', color: '00A1FF', category: 'Vector DBs' },
  { name: 'Qdrant', logo: 'qdrant', color: 'DC382D', category: 'Vector DBs' },
  { name: 'Chroma', logo: 'chroma', color: 'FF6F00', category: 'Vector DBs' },
  { name: 'pgvector', logo: 'postgresql', color: '4169E1', category: 'Vector DBs' },
  { name: 'FAISS', logo: 'meta', color: '0467DF', category: 'Vector DBs' },
  { name: 'LanceDB', logo: 'lancedb', color: '0A0A0A', category: 'Vector DBs' },
  { name: 'Vespa', logo: 'vespa', color: '2B2B2B', category: 'Vector DBs' },

  // ── MLOps ──────────────────────────────────────────────────────
  { name: 'MLflow', logo: 'mlflow', color: '0194E2', category: 'MLOps' },
  { name: 'Kubeflow', logo: 'kubeflow', color: '3B6CE6', category: 'MLOps' },
  { name: 'Airflow', logo: 'apacheairflow', color: '017CEE', category: 'MLOps' },
  { name: 'DVC', logo: 'dvc', color: '945DD6', category: 'MLOps' },
  { name: 'ClearML', logo: 'clearml', color: '2D2D2D', category: 'MLOps' },
  { name: 'Metaflow', logo: 'metaflow', color: '1E1E1E', category: 'MLOps' },
  { name: 'BentoML', logo: 'bentoml', color: '0A0A0A', category: 'MLOps' },
  { name: 'Seldon', logo: 'seldon', color: '1B1B1B', category: 'MLOps' },
  { name: 'Ray', logo: 'ray', color: '028CF0', category: 'MLOps' },
  { name: 'ZenML', logo: 'zenml', color: '342B2B', category: 'MLOps' },
  { name: 'Weights & Biases', logo: 'weightsandbiases', color: 'FFCC33', logoColor: 'black', category: 'MLOps' },

  // ── Data ───────────────────────────────────────────────────────
  { name: 'Pandas', logo: 'pandas', color: '150458', category: 'Data' },
  { name: 'NumPy', logo: 'numpy', color: '013243', category: 'Data' },
  { name: 'Polars', logo: 'polars', color: '0075FF', category: 'Data' },
  { name: 'Dask', logo: 'dask', color: 'FDA061', logoColor: 'black', category: 'Data' },
  { name: 'Apache Spark', logo: 'apachespark', color: 'E25A1C', category: 'Data' },
  { name: 'Ray Data', logo: 'ray', color: '028CF0', category: 'Data' },
  { name: 'DuckDB', logo: 'duckdb', color: 'FFF000', logoColor: 'black', category: 'Data' },
  { name: 'Apache Arrow', logo: 'apachearrow', color: '2D2D2D', category: 'Data' },
  { name: 'dbt', logo: 'dbt', color: 'FF694B', category: 'Data' },

  // ── Visualization ──────────────────────────────────────────────
  { name: 'Matplotlib', logo: 'matplotlib', color: '11557C', category: 'Visualization' },
  { name: 'Seaborn', logo: 'seaborn', color: '3776AB', category: 'Visualization' },
  { name: 'Plotly', logo: 'plotly', color: '3F4F75', category: 'Visualization' },
  { name: 'Bokeh', logo: 'bokeh', color: 'A6CEE3', logoColor: 'black', category: 'Visualization' },
  { name: 'Streamlit', logo: 'streamlit', color: 'FF4B4B', category: 'Visualization' },
  { name: 'Gradio', logo: 'gradio', color: 'F97316', category: 'Visualization' },
  { name: 'Dash', logo: 'plotly', color: '1A1A1A', category: 'Visualization' },
  { name: 'Altair', logo: 'python', color: '3776AB', category: 'Visualization' },

  // ── Cloud AI ───────────────────────────────────────────────────
  { name: 'AWS SageMaker', logo: 'amazonwebservices', color: 'FF9900', logoColor: 'black', category: 'Cloud AI' },
  { name: 'Vertex AI', logo: 'googlecloud', color: '4285F4', category: 'Cloud AI' },
  { name: 'Azure ML', logo: 'microsoftazure', color: '0078D4', category: 'Cloud AI' },
  { name: 'HF Hub', logo: 'huggingface', color: 'FFD21E', logoColor: 'black', category: 'Cloud AI' },
  { name: 'Replicate', logo: 'replicate', color: '000000', category: 'Cloud AI' },
  { name: 'Together AI', logo: 'togetherdotai', color: '0F0F0F', category: 'Cloud AI' },
  { name: 'Anyscale', logo: 'python', color: '00A1FF', category: 'Cloud AI' },
  { name: 'Modal', logo: 'python', color: '7B3FF2', category: 'Cloud AI' },

  // ── Computer Vision ────────────────────────────────────────────
  { name: 'OpenCV', logo: 'opencv', color: '5C3EE8', category: 'Computer Vision' },
  { name: 'Detectron2', logo: 'meta', color: '0467DF', category: 'Computer Vision' },
  { name: 'MMDetection', logo: 'python', color: '3776AB', category: 'Computer Vision' },
  { name: 'Albumentations', logo: 'python', color: '013243', category: 'Computer Vision' },
  { name: 'YOLO', logo: 'python', color: '00FFFF', logoColor: 'black', category: 'Computer Vision' },
  { name: 'MediaPipe', logo: 'google', color: '4285F4', category: 'Computer Vision' },
  { name: 'InsightFace', logo: 'python', color: '1F2C38', category: 'Computer Vision' },
  { name: 'DINO', logo: 'meta', color: '0467DF', category: 'Computer Vision' },

  // ── NLP ────────────────────────────────────────────────────────
  { name: 'spaCy', logo: 'spacy', color: '09A3D1', category: 'NLP' },
  { name: 'NLTK', logo: 'python', color: '3776AB', category: 'NLP' },
  { name: 'Transformers', logo: 'huggingface', color: 'FFD21E', logoColor: 'black', category: 'NLP' },
  { name: 'Gensim', logo: 'python', color: '1F2C38', category: 'NLP' },
  { name: 'HF Tokenizers', logo: 'huggingface', color: 'FFD21E', logoColor: 'black', category: 'NLP' },
  { name: 'CoreNLP', logo: 'java', color: 'ED8B00', category: 'NLP' },
  { name: 'Flair', logo: 'python', color: '13C2C2', category: 'NLP' },
  { name: 'Stanza', logo: 'python', color: '2D2D2D', category: 'NLP' },
  { name: 'AllenNLP', logo: 'python', color: 'B9412C', category: 'NLP' },
]

/** Index for O(1) lookup by name. */
const AI_ML_INDEX: Record<string, AiMlItem> = AI_ML_CATALOG.reduce(
  (acc, item) => {
    acc[item.name] = item
    return acc
  },
  {} as Record<string, AiMlItem>,
)

/** Look up a single item by name. */
export function getAiMl(name: string): AiMlItem | undefined {
  return AI_ML_INDEX[name]
}

/** Return all items in a given category, preserving catalog order. */
export function getAiMlByCategory(category: AiMlCategory): AiMlItem[] {
  return AI_ML_CATALOG.filter((item) => item.category === category)
}

/** All distinct categories in catalog order. */
export function getAiMlCategories(): AiMlCategory[] {
  const seen = new Set<AiMlCategory>()
  const out: AiMlCategory[] = []
  for (const item of AI_ML_CATALOG) {
    if (!seen.has(item.category)) {
      seen.add(item.category)
      out.push(item.category)
    }
  }
  return out
}

/**
 * Build a shields.io badge URL for an AI/ML item.
 *
 * Mirrors the tech-catalog badge format so both stacks look consistent in the
 * generated README.
 */
export function aiMlBadgeUrl(item: AiMlItem): string {
  const label = encodeURIComponent(item.name)
  const base = `https://img.shields.io/badge/${label}-${item.color}`
  const params = new URLSearchParams()
  if (item.logo) params.set('logo', item.logo)
  params.set('logoColor', item.logoColor || 'white')
  params.set('style', 'flat-square')
  return `${base}?${params.toString()}`
}

/** Build a badge URL from a tool name (convenience for the generator). */
export function aiMlBadgeUrlByName(name: string): string | null {
  const item = getAiMl(name)
  return item ? aiMlBadgeUrl(item) : null
}
