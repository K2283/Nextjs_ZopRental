
"use client";

import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,CartesianGrid,Tooltip,PieChart,Pie,Cell,Legend,LineChart,Line,} from "recharts";

interface AdminChartsProps {
  cityRevenue: {
    city: string;
    total_rent: number;
  }[];
  availability: {
    name: string;
    value: number;
  }[];
  userTrends: {
    month: string;
    total: number;
  }[];
}

const COLORS = ["#16a34a", "#ef4444"];

export default function AdminCharts({
  cityRevenue,
  availability,
  userTrends,
}: AdminChartsProps) {
  const totalRevenue = cityRevenue.reduce(
    (sum, item) => sum + Number(item.total_rent),
    0
  );

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      {/* REVENUE BAR CHART */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            Monthly Rental Revenue
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Estimated monthly rental value by city
          </p>
        </div>

        <div className="mb-5">
          <p className="text-sm text-gray-500">
            Total Estimated Monthly Value
          </p>

          <p className="mt-1 text-3xl font-bold text-blue-700">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="h-[320px] w-full">
          {cityRevenue.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No revenue data available.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={cityRevenue}
                margin={{ top: 10, right: 15, left: 10, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="city"
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value: number) =>
                    `₹${value.toLocaleString("en-IN")}`
                  }
                />

                <Tooltip
                  formatter={(value) => [
                    `₹${Number(value).toLocaleString("en-IN")}`,
                    "Estimated rent",
                  ]}
                />

                <Bar
                  dataKey="total_rent"
                  name="Estimated Rent"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={65}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* PROPERTY AVAILABILITY DONUT CHART */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            Property Availability
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Available versus unavailable properties
          </p>
        </div>

        <div className="h-[300px] w-full">
          {availability.every((item) => item.value === 0) ? (
            <p className="py-10 text-center text-gray-500">
              No property data available.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={availability}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={4}
                  label={({ name, percent }) =>
                    `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                  }
                >
                  {availability.map((item, index) => (
                    <Cell
                      key={item.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* USER REGISTRATION LINE CHART */}
      <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-900">
            User Registration Trends
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Monthly new user registrations
          </p>
        </div>

        <div className="h-[300px] w-full">
          {userTrends.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No registration data available.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={userTrends}
                margin={{ top: 10, right: 15, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="total"
                  name="New Users"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </div>
  );
}
