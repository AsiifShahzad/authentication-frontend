import { Outlet } from "react-router-dom";
import { Card } from "antd";

function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <Card
        className="w-full max-w-md shadow-2xl rounded-2xl"
      >

        <div className="mb-6 text-center">

          <h1 className="text-3xl font-bold">
            Your App
          </h1>

          <p className="text-gray-500 mt-2">
            Authentication Portal
          </p>

        </div>

        <Outlet />

      </Card>
    </div>
  );
}

export default AuthLayout;