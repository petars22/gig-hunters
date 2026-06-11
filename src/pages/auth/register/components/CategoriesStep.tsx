import { useEffect, useMemo, useState } from 'react'
import { Button, Input } from 'antd'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeft, faMagnifyingGlass, faCheck } from '@fortawesome/free-solid-svg-icons'

import { categoryService, type Category } from '@/services/categoryService'

interface CategoriesStepProps {
  initialSelected: string[]
  onBack: () => void
  onContinue: (subcategoryIds: string[]) => void
}

export default function CategoriesStep({
  initialSelected,
  onBack,
  onContinue,
}: CategoriesStepProps) {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialSelected),
  )

  useEffect(() => {
    let cancelled = false
    categoryService
      .getAll()
      .then(res => {
        if (!cancelled) setCategories(res.data)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return categories
    return categories
      .map(cat => {
        const matchesCat = cat.name.toLowerCase().includes(q)
        const subs = matchesCat
          ? cat.subcategories
          : cat.subcategories.filter(s => s.name.toLowerCase().includes(q))
        return { ...cat, subcategories: subs }
      })
      .filter(cat => cat.subcategories.length > 0)
  }, [categories, search])

  const toggle = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleContinue = () => {
    onContinue(Array.from(selected))
  }

  const count = selected.size

  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          What kind of work are you looking for?
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Pick one or more areas. You can change these later.
        </p>
      </div>

      <Input
        size="large"
        allowClear
        prefix={<FontAwesomeIcon icon={faMagnifyingGlass} className="text-slate-400" />}
        placeholder="Search categories or skills"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="max-h-[420px] overflow-y-auto pr-1 flex flex-col gap-4">
        {loading && (
          <p className="text-center text-slate-500 text-sm py-8">
            Loading categories…
          </p>
        )}

        {!loading && filtered.length === 0 && (
          <p className="text-center text-slate-500 text-sm py-8">
            No matches. Try a different search.
          </p>
        )}

        {filtered.map(cat => (
          <div key={cat.id}>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              {cat.name}
            </p>
            <div className="flex flex-wrap gap-2">
              {cat.subcategories.map(sub => {
                const active = selected.has(sub.id)
                return (
                  <button
                    type="button"
                    key={sub.id}
                    onClick={() => toggle(sub.id)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition flex items-center gap-1.5 ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400 hover:text-indigo-600'
                    }`}
                  >
                    {active && <FontAwesomeIcon icon={faCheck} className="text-[10px]" />}
                    {sub.name}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2">
        <Button
          type="text"
          icon={<FontAwesomeIcon icon={faArrowLeft} />}
          onClick={onBack}
        >
          Back
        </Button>
        <p className="text-sm text-slate-500">
          {count === 0 ? 'No categories selected' : `${count} selected`}
        </p>
        <Button
          type="primary"
          size="large"
          disabled={count === 0}
          onClick={handleContinue}
        >
          Continue
        </Button>
      </div>
    </div>
  )
}
