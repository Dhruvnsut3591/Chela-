// Two or three choices side by side. Each option: [value, text, small second line].
export const Switch = ({ label, value, onChange, options }) => (
  <div className="switch" role="group" aria-label={label} style={{ '--n': options.length }}>
    {options.map(([id, text, more]) => (
      <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
        {text}
        {more && (
          <>
            <br />
            {more}
          </>
        )}
      </button>
    ))}
  </div>
)
