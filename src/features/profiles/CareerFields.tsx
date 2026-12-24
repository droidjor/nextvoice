import {
  captions, choices, experience, fieldsFor, levels,
  type Career, type Field, type Filters, type Level,
} from "./career";

const ranges = {
  Emergente: "0–4 años",
  Profesional: "5–19 años",
  Consolidado: "20 años o más",
};

export function ExperienceBadge({ level }: { level: Level | null }) {
  if (!level) return null;
  const note = level + " · " + ranges[level] + " de experiencia declarada";
  return (
    <span className="nv-level" data-level={level} title={note}>
      <span aria-hidden="true" />{level}
      <span className="sr-only"> · {ranges[level]} de experiencia declarada</span>
    </span>
  );
}

const examples = {
  languages: "Español, inglés", accents: "Andaluz, canario",
  source_languages: "Inglés, francés", target_languages: "Español",
};

function selectOptions(key: Field) {
  return key in choices ? choices[key as keyof typeof choices] : null;
}

type EditorProps = {
  data: Career;
  categories: string[];
  year: number;
  change: (values: Partial<Career>) => void;
};

export function CareerEditor({ data, categories, year, change }: EditorProps) {
  const level = experience(data.start_year, year);
  return (
    <section className="nv-career" id="experiencia">
      <h2>Experiencia y disponibilidad</h2>
      <p>Todos los datos son opcionales. En un perfil público se muestran el nivel y los campos que completes. El año exacto es privado.</p>
      <div className="nv-fields">
        <label>Año de inicio profesional
          <input type="number" min={1900} max={year} step={1} inputMode="numeric"
            placeholder="Ej. 2017" value={data.start_year ?? ""}
            onChange={e => change({ start_year: e.target.value ? Number(e.target.value) : null })} />
        </label>
        {fieldsFor(categories).map(key => {
          const value = data[key];
          const options = selectOptions(key);
          if (key === "voice_ages" || key === "voice_tones" || key === "sound_skills") {
            const selected = data[key];
            return (
              <fieldset key={key}>
                <legend>{captions[key]} · Selección múltiple</legend>
                <div>
                  {choices[key].map(item => (
                    <button key={item} type="button" aria-pressed={selected.includes(item)}
                      onClick={() => change({ [key]: selected.includes(item)
                        ? selected.filter(v => v !== item) : [...selected, item] })}>
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>
            );
          }
          return (
            <label key={key}>{captions[key]}
              {options ? (
                <select value={value ?? ""} onChange={e => change({ [key]: e.target.value || null })}>
                  <option value="">Sin especificar</option>
                  {options.map(item => <option key={item}>{item}</option>)}
                </select>
              ) : (
                <input maxLength={180} value={value ?? ""} placeholder={examples[key as keyof typeof examples]}
                  onChange={e => change({ [key]: e.target.value })} />
              )}
            </label>
          );
        })}
      </div>
      <p>{level ? "Nivel estimado · " + level + " (" + ranges[level] + "). " : ""}
        Separa idiomas y acentos con comas. Si quitas una especialidad y guardas, se borran los campos exclusivos de esa especialidad.</p>
    </section>
  );
}

type FilterProps = { role: string; filters: Filters; change: (next: Filters) => void };

export function CareerFilters({ role, filters, change }: FilterProps) {
  const count = Object.values(filters).filter(value => value?.trim()).length;
  return (
    <details className="nv-refine">
      <summary>Más filtros{count > 0 ? " (" + count + ")" : ""}</summary>
      <div className="nv-fields">
        <label>Experiencia
          <select value={filters.experience ?? ""}
            onChange={e => change({ ...filters, experience: e.target.value })}>
            <option value="">Cualquier nivel</option>
            {levels.map(item => <option key={item} value={item}>{item} · {ranges[item]}</option>)}
          </select>
        </label>
        {fieldsFor([role]).map(key => {
          const options = selectOptions(key);
          const set = (text: string) => change({ ...filters, [key]: text });
          return (
            <label key={key}>{captions[key]}
              {options ? (
                <select value={filters[key] ?? ""} onChange={e => set(e.target.value)}>
                  <option value="">Todos</option>
                  {options.map(item => <option key={item}>{item}</option>)}
                </select>
              ) : (
                <input type="search" value={filters[key] ?? ""} onChange={e => set(e.target.value)}
                  placeholder={examples[key as keyof typeof examples].split(",")[0]} />
              )}
            </label>
          );
        })}
      </div>
      <button type="button" onClick={() => change({})}>Borrar filtros adicionales</button>
    </details>
  );
}
