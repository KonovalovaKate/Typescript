enum GridFilterTypeEnum {
  Match = "match",
  Range = "range",
}

type GridFilterValue<T> = {
  type: GridFilterTypeEnum;
  filter: Extract<T, string | number>;
  filterTo?: Extract<T, string | number>;
};

type GridFilterSetValues<T> = {
  values: T[];
};

type MatchFilter<T> = GridFilterValue<T> & {
  type: GridFilterTypeEnum.Match;
  filterTo?: never;
};

type RangeFilter<T> = GridFilterValue<T> & {
  type: GridFilterTypeEnum.Range;
  filterTo: Extract<T, string | number>;
};

type SetFilter<T> = GridFilterSetValues<T>;

type Filter<T> = MatchFilter<T> | RangeFilter<T> | SetFilter<T>;

interface Movie {
  title: string;
  year: number;
  rating: number;
  awards: string[];
}

interface Category {
  name: string;
  movies: Movie[];
}

interface MovieFiltersState {
  search: MatchFilter<string> | null;
  year: RangeFilter<number> | null;
  rating: RangeFilter<number> | null;
  awards: SetFilter<string> | null;
}

interface CategoryFiltersState {
  search: MatchFilter<string> | null;
}

interface SearchableList<TItem, TFilters> {
  items: TItem[];
  filters: TFilters;
  applySearchValue(value: string): void;
}

interface FilterableList<TItem, TFilters> extends SearchableList<TItem, TFilters> {
  applyFiltersValue(filters: Partial<TFilters>): void;
}

class MovieList implements FilterableList<Movie, MovieFiltersState> {
  items: Movie[];
  filters: MovieFiltersState;

  constructor(items: Movie[]) {
    this.items = items;
    this.filters = {
      search: null,
      year: null,
      rating: null,
      awards: null,
    };
  }

  applySearchValue(value: string): void {
    this.filters.search = value
      ? { type: GridFilterTypeEnum.Match, filter: value }
      : null;
  }

  applyFiltersValue(filters: Partial<MovieFiltersState>): void {
    this.filters = { ...this.filters, ...filters };
  }

  getFilteredItems(): Movie[] {
    let result = [...this.items];

    const { search, year, rating, awards } = this.filters;

    if (search) {
      const term = search.filter.toLowerCase();
      result = result.filter((m) => m.title.toLowerCase().includes(term));
    }

    if (year) {
      result = result.filter(
        (m) => m.year >= year.filter && m.year <= year.filterTo
      );
    }

    if (rating) {
      result = result.filter(
        (m) => m.rating >= rating.filter && m.rating <= rating.filterTo
      );
    }

    if (awards) {
      result = result.filter((m) =>
        awards.values.some((award) => m.awards.includes(award))
      );
    }

    return result;
  }
}

class CategoryList implements SearchableList<Category, CategoryFiltersState> {
  items: Category[];
  filters: CategoryFiltersState;

  constructor(items: Category[]) {
    this.items = items;
    this.filters = { search: null };
  }

  applySearchValue(value: string): void {
    this.filters.search = value
      ? { type: GridFilterTypeEnum.Match, filter: value }
      : null;
  }

  getFilteredItems(): Category[] {
    const { search } = this.filters;
    if (!search) return [...this.items];

    const term = search.filter.toLowerCase();
    return this.items.filter((c) => c.name.toLowerCase().includes(term));
  }
}

const movies = new MovieList([
  { title: "Inception", year: 2010, rating: 8.8, awards: ["Oscar", "BAFTA"] },
  { title: "Parasite", year: 2019, rating: 8.5, awards: ["Oscar", "Palme d'Or"] },
  { title: "Interstellar", year: 2014, rating: 8.6, awards: ["Oscar"] },
]);

movies.applySearchValue("inter");

movies.applyFiltersValue({
  year: { type: GridFilterTypeEnum.Range, filter: 2010, filterTo: 2020 },
  awards: { values: ["Oscar"] },
});

console.log(movies.getFilteredItems());

const categories = new CategoryList([
  { name: "Sci-Fi", movies: [] },
  { name: "Thriller", movies: [] },
]);

categories.applySearchValue("sci");
console.log(categories.getFilteredItems());
