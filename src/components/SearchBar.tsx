import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { PropertyCategory, PropertyPurpose, SearchFilters } from '../types/realestate';
import { CATEGORY_LABELS, PURPOSE_LABELS } from '../utils/formatters';

interface SearchBarProps {
  filters: SearchFilters;
  onChange: (next: SearchFilters) => void;
  onSubmitSearch: () => void;
  onReset: () => void;
  availableCities: string[];
  availableNeighborhoods: string[];
}

const CATEGORIES: PropertyCategory[] = [
  'casa',
  'apartamento',
  'cobertura',
  'terreno',
  'comercial',
  'fazenda',
  'sitio',
  'chacara',
];

export const SearchBar: React.FC<SearchBarProps> = ({
  filters,
  onChange,
  onSubmitSearch,
  onReset,
  availableCities,
  availableNeighborhoods,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [codeMode, setCodeMode] = useState(false);
  const typeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!typeMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (typeMenuRef.current && !typeMenuRef.current.contains(e.target as Node)) {
        setTypeMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTypeMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [typeMenuOpen]);

  const isRuralSelected =
    filters.category === 'fazenda' ||
    filters.category === 'sitio' ||
    filters.category === 'chacara';

  const handleQuickPurpose = (purpose: PropertyPurpose) => {
    onChange({ ...filters, purpose, code: '' });
    onSubmitSearch();
  };

  if (codeMode) {
    return (
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-3 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#F7F8FA]">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={filters.code}
              onChange={(e) => onChange({ ...filters, code: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSubmitSearch();
              }}
              placeholder="Digite o código do imóvel ou fazenda (ex.: DB-104)"
              className="w-full bg-transparent text-sm text-[#1F2937] placeholder:text-gray-400 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSubmitSearch}
              className="flex-1 sm:flex-initial px-6 py-3.5 rounded-full bg-[#B91C1C] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#991B1B] transition cursor-pointer whitespace-nowrap"
            >
              Buscar código
            </button>
            <button
              type="button"
              onClick={() => {
                setCodeMode(false);
                onChange({ ...filters, code: '' });
              }}
              className="px-4 py-3.5 rounded-full border border-gray-200 text-xs font-semibold text-gray-600 hover:border-gray-300 transition cursor-pointer whitespace-nowrap"
            >
              Voltar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl">
      <div className="bg-white rounded-3xl border border-gray-200 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-3 sm:p-4 relative">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
          {/* Pretensão */}
          <div className="relative lg:w-44">
            <label className="sr-only" htmlFor="search-purpose">
              Pretensão
            </label>
            <select
              id="search-purpose"
              value={filters.purpose}
              onChange={(e) =>
                onChange({ ...filters, purpose: e.target.value as '' | PropertyPurpose })
              }
              className="w-full appearance-none bg-[#F7F8FA] hover:bg-gray-100 rounded-2xl px-4 py-3.5 pr-9 text-sm font-medium text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#B91C1C]/30 cursor-pointer"
            >
              <option value="">Pretensão: Todos</option>
              {(Object.keys(PURPOSE_LABELS) as PropertyPurpose[]).map((p) => (
                <option key={p} value={p}>
                  {PURPOSE_LABELS[p]}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Tipo imóvel painel grade */}
          <div ref={typeMenuRef} className="relative lg:w-48">
            <button
              type="button"
              onClick={() => setTypeMenuOpen(!typeMenuOpen)}
              className="w-full flex items-center justify-between gap-2 bg-[#F7F8FA] hover:bg-gray-100 rounded-2xl px-4 py-3.5 text-sm font-medium text-[#1F2937] transition cursor-pointer"
              aria-expanded={typeMenuOpen}
            >
              <span className="truncate">
                {filters.category ? CATEGORY_LABELS[filters.category] : 'Tipo imóvel'}
              </span>
              <ChevronDown className="w-4 h-4 text-gray-500 shrink-0" />
            </button>

            {typeMenuOpen && (
              <div className="absolute left-0 top-full mt-2 w-full sm:w-80 bg-white rounded-2xl border border-gray-200 shadow-xl p-3 z-30">
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-gray-400">
                    Selecione o tipo
                  </span>
                  {filters.category && (
                    <button
                      type="button"
                      onClick={() => {
                        onChange({ ...filters, category: '' });
                        setTypeMenuOpen(false);
                      }}
                      className="text-xs text-[#B91C1C] font-semibold hover:underline cursor-pointer"
                    >
                      Todos
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CATEGORIES.map((cat) => {
                    const active = filters.category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onChange({ ...filters, category: active ? '' : cat });
                          setTypeMenuOpen(false);
                        }}
                        className={`px-3 py-2.5 rounded-xl text-left text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-[#B91C1C] text-white'
                            : 'bg-[#F7F8FA] text-[#1F2937] hover:bg-gray-100'
                        }`}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Campo livre */}
          <div className="flex-1 flex items-center gap-2.5 bg-[#F7F8FA] rounded-2xl px-4 py-3.5">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => onChange({ ...filters, query: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSubmitSearch();
              }}
              placeholder="Condomínio, região, bairro ou cidade"
              className="w-full bg-transparent text-sm text-[#1F2937] placeholder:text-gray-400 focus:outline-none"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => onChange({ ...filters, query: '' })}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Mais filtros */}
          <button
            type="button"
            onClick={() => setMoreOpen(!moreOpen)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl border text-xs font-semibold uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
              moreOpen
                ? 'border-[#B91C1C] text-[#B91C1C] bg-[#B91C1C]/5'
                : 'border-gray-200 text-gray-700 hover:border-gray-300'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Mais filtros</span>
          </button>

          {/* Encontrar imóvel */}
          <button
            type="button"
            onClick={onSubmitSearch}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#B91C1C] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#991B1B] transition cursor-pointer whitespace-nowrap min-h-[46px]"
          >
            <Search className="w-4 h-4" />
            <span>Encontrar imóvel</span>
          </button>
        </div>

        {/* Painel expandido Mais filtros */}
        {moreOpen && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Cidade
              </label>
              <select
                value={filters.city}
                onChange={(e) => onChange({ ...filters, city: e.target.value })}
                className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none"
              >
                <option value="">Todas as cidades</option>
                {availableCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Bairro / Região
              </label>
              <select
                value={filters.neighborhood}
                onChange={(e) => onChange({ ...filters, neighborhood: e.target.value })}
                className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none"
              >
                <option value="">Todos os bairros</option>
                {availableNeighborhoods.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Quartos mínimos
              </label>
              <select
                value={filters.minBedrooms}
                onChange={(e) =>
                  onChange({ ...filters, minBedrooms: Number(e.target.value) })
                }
                className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none"
              >
                <option value={0}>Qualquer</option>
                <option value={1}>1+ quartos</option>
                <option value={2}>2+ quartos</option>
                <option value={3}>3+ quartos</option>
                <option value={4}>4+ quartos</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Suítes mínimas
              </label>
              <select
                value={filters.minSuites}
                onChange={(e) =>
                  onChange({ ...filters, minSuites: Number(e.target.value) })
                }
                className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none"
              >
                <option value={0}>Qualquer</option>
                <option value={1}>1+ suítes</option>
                <option value={2}>2+ suítes</option>
                <option value={3}>3+ suítes</option>
                <option value={4}>4+ suítes</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Vagas mínimas
              </label>
              <select
                value={filters.minParking}
                onChange={(e) =>
                  onChange({ ...filters, minParking: Number(e.target.value) })
                }
                className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none"
              >
                <option value={0}>Qualquer</option>
                <option value={1}>1+ vagas</option>
                <option value={2}>2+ vagas</option>
                <option value={4}>4+ vagas</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                Valor máximo (R$)
              </label>
              <input
                type="number"
                min={0}
                step={50000}
                value={filters.maxPrice ?? ''}
                onChange={(e) =>
                  onChange({
                    ...filters,
                    maxPrice: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="Ex.: 3500000"
                className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none tabular-nums"
              />
            </div>

            {isRuralSelected ? (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#B91C1C] mb-1">
                  Área rural mínima (ha)
                </label>
                <input
                  type="number"
                  min={0}
                  step={5}
                  value={filters.minHectares ?? ''}
                  onChange={(e) =>
                    onChange({
                      ...filters,
                      minHectares: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  placeholder="Ex.: 50 ha"
                  className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none tabular-nums"
                />
              </div>
            ) : (
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                  Ordenação
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) =>
                    onChange({
                      ...filters,
                      sortBy: e.target.value as SearchFilters['sortBy'],
                    })
                  }
                  className="w-full rounded-xl bg-[#F7F8FA] px-3 py-2.5 text-sm text-[#1F2937] focus:outline-none"
                >
                  <option value="relevancia">Relevância</option>
                  <option value="menor_preco">Menor preço</option>
                  <option value="maior_preco">Maior preço</option>
                  <option value="maior_area">Maior área</option>
                  <option value="recentes">Mais recentes</option>
                </select>
              </div>
            )}

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setMoreOpen(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:border-[#B91C1C] hover:text-[#B91C1C] transition cursor-pointer"
              >
                Limpar filtros
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Atalhos discretos abaixo da barra */}
      <div className="mt-3 flex flex-wrap items-center gap-4 px-2 text-xs text-gray-500">
        <button
          type="button"
          onClick={() => setCodeMode(true)}
          className="hover:text-[#B91C1C] underline underline-offset-4 transition cursor-pointer"
        >
          Busca por código
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => handleQuickPurpose('permuta')}
          className="hover:text-[#B91C1C] transition cursor-pointer"
        >
          Troca e Permuta
        </button>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={() => handleQuickPurpose('lancamento')}
          className="hover:text-[#B91C1C] transition cursor-pointer"
        >
          Lançamentos
        </button>
      </div>
    </div>
  );
};
