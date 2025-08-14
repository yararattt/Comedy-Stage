import React, { useContext, useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { useNavigate, Link } from "react-router-dom";
import { Mic2, Building2, Ticket, ArrowLeft } from "lucide-react";
import { AuthContext } from "../api/context/AuthContext";
import { getToken, setToken, removeToken } from "../api/helpers";
import strapi from "../api/strapi";
import { register as registerService } from "../api/context/authService";
import { secondsInDay } from "date-fns/constants";

interface RoleOption {
  key: string;
  icon: React.ReactNode;
  label: string;
  desc: string;
}

export function SignupForm() {
  const [step, setStep] = useState<number>(1);
  const { setUser } = useContext(AuthContext);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [role, setRole] = useState<string>("");

  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");

  const navigate = useNavigate();

  const roles: RoleOption[] = [
    {
      key: "artist",
      icon: <Mic2 className="h-16 w-16" />,
      label: "Performer",
      desc: "Book venues and grow your audience.",
    },
    {
      key: "venue",
      icon: <Building2 className="h-16 w-16" />,
      label: "Venue",
      desc: "List your space and host shows.",
    },
    {
      key: "spectator",
      icon: <Ticket className="h-16 w-16" />,
      label: "Spectator",
      desc: "Discover and attend events.",
    },
  ];

  // Role selection moves to account creation
  const handleRoleSelect = (selected: string) => {
    setRole(selected);
    setStep(2);
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const handleAccountSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const { jwt, user } = await registerService(
        username,
        email,
        password,
        firstName,
        lastName
      );
      setToken(jwt);
      await strapi.put(`/users/${user.id}`, {
        data: { first_name: firstName, second_name: lastName },
      });
      setUser(user);
      switch (role) {
        case "artist":
          navigate("/dashboard/events");
          break;
        case "venue":
          navigate("/dashboard/venues");
          break;
        default:
          navigate("/dashboard/tickets");
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please check your data and try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 pb-5 pt-1">
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-center">
            What do you want?
          </h2>
          <div className="grid grid-cols-1 gap-2">
            {roles.map(({ key, icon, label, desc }) => (
              <Button
                key={key}
                type="button"
                onClick={() => handleRoleSelect(key)}
                className="h-auto border rounded-xl p-4 flex flex-col items-center text-center space-y-1 hover:bg-gray-50 hover:text-gray-500"
              >
                <div>{icon}</div>
                <span className="font-semibold text-xl">{label}</span>
                <span className="text-sm">{desc}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <Button variant="ghost" onClick={handleBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-xl font-semibold text-center capitalize">
            {role} Sign Up
          </h2>
          <form onSubmit={handleAccountSubmit} className="space-y-5">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <div className="flex gap-6 col-span-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="secondName">Second Name</Label>
                    <Input
                      id="secondName"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            {error && <p className="text-red-500">{error}</p>}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Registering…" : "Sign Up"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
