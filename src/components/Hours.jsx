import { hours, hoursAssumed } from '../data.js'

export default function Hours() {
  return (
    <dl className="hours" data-tz="Asia/Jakarta" data-assumed={hoursAssumed ? '' : undefined}>
      {hours.map((h) => (
        <div key={h.days} style={{ display: 'contents' }}>
          <dt data-days={h.dataDays}>{h.days}</dt>
          <dd>{h.time}</dd>
        </div>
      ))}
    </dl>
  )
}
