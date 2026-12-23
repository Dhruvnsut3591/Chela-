import { Nav } from '../ui/Nav.jsx'

// Part 2B turns these into cards you can open and edit.
const SKILLS = [
  ['Simple explainer', 'Explains hard things in easy words'],
  ['Episode script', 'Writes the next part of your series'],
  ['Stickman animation', 'Plans a small stick figure video'],
]

export const Skills = () => (
  <section className="screen skills">
    <header>
      <h1>Skills</h1>
    </header>
    <div className="page">
      <p>Skills are saved ways of working. You will open and edit these three in the next part of the app.</p>
      <ul>
        {SKILLS.map(([name, about]) => (
          <li key={name}>
            <h2>{name}</h2>
            <p>{about}</p>
          </li>
        ))}
      </ul>
    </div>
    <div className="dock">
      <Nav />
    </div>
  </section>
)
