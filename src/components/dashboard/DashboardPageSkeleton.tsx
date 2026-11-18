import { LoadingSkeleton } from '../ui'

function DashboardPageSkeleton() {
  return (
    <div aria-label="Bosh sahifa yuklanmoqda" className="dashboard-skeleton" role="status">
      <LoadingSkeleton width="38%" height={11} />
      <LoadingSkeleton width="54%" height={48} />
      <div className="dashboard-skeleton__stats">
        {Array.from({ length: 5 }, (_, index) => (
          <div className="dashboard-skeleton__stat" key={index}>
            <LoadingSkeleton width={38} height={28} />
            <LoadingSkeleton width="72%" height={9} />
          </div>
        ))}
      </div>
      <div className="dashboard-skeleton__feature">
        <LoadingSkeleton height={184} width={132} />
        <div>
          <LoadingSkeleton width={80} height={10} />
          <LoadingSkeleton width={240} height={28} />
          <LoadingSkeleton width={180} height={12} />
          <LoadingSkeleton width="100%" height={7} />
        </div>
      </div>
    </div>
  )
}

export default DashboardPageSkeleton
