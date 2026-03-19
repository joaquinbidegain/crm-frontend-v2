import { useState, useRef, useEffect } from "react"
import { Link } from "react-router-dom"
import { Search } from "lucide-react"
import * as Popover from "@radix-ui/react-popover"
import { useQuery } from "@tanstack/react-query"
import { useDebounce } from "@/hooks/useDebounce"
import { companiesApi } from "@/features/companies/api/companiesApi"
import { contactsApi } from "@/features/contacts/api/contactsApi"
import { opportunitiesApi } from "@/features/opportunities/api/opportunitiesApi"
import { vehicleApi } from "@/features/vehicles/api/vehicleApi"
import type { CompanyResponse } from "@/types/company"
import type { ContactResponse } from "@/types/contact"
import type { OpportunityResponse } from "@/types/opportunity"
import type { VehicleResponse } from "@/types/vehicle"

export function GlobalSearch() {
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const debouncedQ = useDebounce(query, 350)
  const enabled = debouncedQ.length >= 2

  const { data: companiesData } = useQuery({
    queryKey: ["global-search", "companies", debouncedQ],
    queryFn: () => companiesApi.getAll({ name: debouncedQ, size: 5 }),
    enabled,
  })

  const { data: contactsData } = useQuery({
    queryKey: ["global-search", "contacts", debouncedQ],
    queryFn: () => contactsApi.getAll({ search: debouncedQ, size: 5 }),
    enabled,
  })

  const { data: opportunitiesData } = useQuery({
    queryKey: ["global-search", "opportunities", debouncedQ],
    queryFn: () => opportunitiesApi.getAll({ search: debouncedQ, size: 5 }),
    enabled,
  })

  const { data: vehiclesData } = useQuery({
    queryKey: ["global-search", "vehicles", debouncedQ],
    queryFn: () => vehicleApi.getAll({ search: debouncedQ, size: 5 }),
    enabled,
  })

  const companies: CompanyResponse[] = companiesData?.content ?? []
  const contacts: ContactResponse[] = contactsData?.content ?? []
  const opportunities: OpportunityResponse[] = opportunitiesData?.content ?? []
  const vehicles: VehicleResponse[] = vehiclesData?.content ?? []

  const hasResults = companies.length > 0 || contacts.length > 0 || opportunities.length > 0 || vehicles.length > 0
  const showDropdown = open && debouncedQ.length >= 2

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false)
        inputRef.current?.blur()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  function handleSelect() {
    setQuery("")
    setOpen(false)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value
    setQuery(val)
    setOpen(val.length >= 2)
  }

  return (
    <Popover.Root open={showDropdown} onOpenChange={setOpen}>
      <Popover.Anchor asChild>
        <div className="relative w-56 lg:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            ref={inputRef}
            value={query}
            onChange={handleChange}
            onFocus={() => { if (query.length >= 2) setOpen(true) }}
            placeholder="Buscar…"
            className="w-full rounded-md border border-border bg-background py-1.5 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </Popover.Anchor>

      <Popover.Portal>
        <Popover.Content
          onOpenAutoFocus={(e) => e.preventDefault()}
          align="start"
          sideOffset={6}
          className="z-50 w-80 rounded-lg border border-border bg-card shadow-lg outline-none"
        >
          <div className="max-h-96 overflow-y-auto py-1">
            {!hasResults ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                Sin resultados
              </p>
            ) : (
              <>
                {companies.length > 0 && (
                  <section>
                    <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Empresas
                    </p>
                    <ul>
                      {companies.map((c) => (
                        <li key={c.id}>
                          <Link
                            to={`/companies/${c.id}`}
                            onClick={handleSelect}
                            className="flex flex-col px-3 py-2 hover:bg-accent"
                          >
                            <span className="text-sm font-medium">{c.name}</span>
                            {c.industry && (
                              <span className="text-xs text-muted-foreground">{c.industry}</span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {contacts.length > 0 && (
                  <section>
                    <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Contactos
                    </p>
                    <ul>
                      {contacts.map((c) => (
                        <li key={c.id}>
                          <Link
                            to={`/contacts/${c.id}`}
                            onClick={handleSelect}
                            className="flex flex-col px-3 py-2 hover:bg-accent"
                          >
                            <span className="text-sm font-medium">
                              {c.firstName} {c.lastName}
                            </span>
                            {c.companyName && (
                              <span className="text-xs text-muted-foreground">
                                {c.companyName}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {opportunities.length > 0 && (
                  <section>
                    <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Oportunidades
                    </p>
                    <ul>
                      {opportunities.map((o) => (
                        <li key={o.id}>
                          <Link
                            to={`/opportunities/${o.id}`}
                            onClick={handleSelect}
                            className="flex items-center justify-between px-3 py-2 hover:bg-accent"
                          >
                            <span className="text-sm font-medium">{o.title}</span>
                            {o.amount != null && (
                              <span className="ml-2 text-xs text-muted-foreground">
                                ${o.amount.toLocaleString()}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {vehicles.length > 0 && (
                  <section>
                    <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Vehículos
                    </p>
                    <ul>
                      {vehicles.map((v) => (
                        <li key={v.id}>
                          <Link
                            to={`/vehicles/${v.id}`}
                            onClick={handleSelect}
                            className="flex items-center gap-3 px-3 py-2 hover:bg-accent"
                          >
                            {v.primaryImageUrl ? (
                              <img
                                src={v.primaryImageUrl}
                                alt=""
                                className="h-8 w-10 shrink-0 rounded object-cover"
                              />
                            ) : (
                              <div className="h-8 w-10 shrink-0 rounded bg-muted" />
                            )}
                            <div className="min-w-0">
                              <span className="block truncate text-sm font-medium">
                                {v.make} {v.model} {v.version}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {v.year && `${v.year} · `}
                                {v.condition === "NEW" ? "Nuevo" : "Usado"}
                                {v.basePrice != null && ` · $${v.basePrice.toLocaleString("es-AR")}`}
                              </span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
