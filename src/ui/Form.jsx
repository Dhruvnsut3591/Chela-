// A small form without the browser's own form, which some pages block (the private preview page, for example).
// Enter in a one-line box sends it. The button calls the same function with onClick.
export const Form = ({ onSend, ...rest }) => (
  <div
    role="form"
    onKeyDown={(e) => {
      if (e.key !== 'Enter' || e.nativeEvent.isComposing || e.target.tagName !== 'INPUT') return
      e.preventDefault()
      onSend()
    }}
    {...rest}
  />
)
