/** Search feature — public server/data API. Client components live in ./components. */

export { searchRepository } from "./server/search.repository";
export type { SearchResult, Suggestions, SuggestionProduct } from "./types";
export {
  searchParamsSchema,
  suggestParamsSchema,
  type SearchParamsInput,
} from "./validation/schemas";
