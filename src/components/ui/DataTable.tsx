import { Table, type TableProps } from 'antd'

interface DataTableProps<T extends object> extends TableProps<T> {
  minWidth?: number
}

export default function DataTable<T extends object>({
  minWidth = 960,
  className,
  ...props
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto overflow-y-hidden">
      <div style={{ minWidth }}>
        <Table<T> className={className} {...props} />
      </div>
    </div>
  )
}