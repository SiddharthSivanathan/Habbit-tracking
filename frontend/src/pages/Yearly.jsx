import React, { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function Yearly() {
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    const fetchHabits = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snapshot = await getDocs(
        collection(db, "users", user.uid, "habits")
      );

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setHabits(data);
    };

    fetchHabits();
  }, []);

  const months = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];

  // 📊 Monthly data
  const monthlyData = months.map((m, index) => {
    let total = 0;
    let completed = 0;

    habits.forEach((habit) => {
      Object.keys(habit.history).forEach((date) => {
        const d = new Date(date);
        if (d.getMonth() === index) {
          total++;
          if (habit.history[date]) completed++;
        }
      });
    });

    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    return {
      month: m,
      value: percent,
      total,
      completed,
    };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white p-6">

      <h1 className="text-3xl font-bold mb-6 text-center">
        Yearly Statistics 📊
      </h1>

      {/* 📈 GRAPH */}
      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={monthlyData}>
            <XAxis dataKey="month" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.3}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* 📦 MONTH CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {monthlyData.map((m, i) => (
          <div key={i} className="bg-white p-4 rounded-xl shadow">
            <h2 className="font-semibold text-lg">{m.month}</h2>
            <p className="text-gray-500 text-sm">
              Habits Tracked: {m.total}
            </p>
            <p className="text-gray-500 text-sm">
              Completed: {m.completed}
            </p>
            <p className="text-green-600 font-bold mt-2">
              Progress: {m.value}%
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}

export default Yearly;