"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { Input } from "@/components/ui/input";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, FieldDescription } from "./ui/field";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "./ui/form";
import { signUp } from "@/server/user";
import { toast } from "sonner";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Spinner } from "./ui/spinner";
import { signInWithGoogle } from "@/lib/auth-client";


export const formSchema = z.object({
  name:z.string().min(1,{message:"name is required"}),
  email: z.email({ message: "Invalid email address" }),

  password: z
    .string()
    .min(4, { message: "Password must be at least 4 characters" }),
});

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) 
{
  const [isLoading,setIsLoading] = useState(false)
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name:"",
      email: "",
      password: "",
    },
  });
   const router = useRouter();
  
 async function onSubmit(values: z.infer<typeof formSchema>) {
   setIsLoading(true);

   const { name, email, password } = values;

   const { success, message } = await signUp(name, email, password);

   if (success) {
     toast.success(`Welcome aboard, ${name}! Please verify your email to get started.`);
     router.push("/dashboard");
   } else {
     toast.error(message as string);
   }

   setIsLoading(false);
 }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="name" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder="email" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input placeholder="...." {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <Field>{

                isLoading?(
                  <Button disabled size="sm">
        <Spinner />
        Loading
      </Button>):(<Button type="submit" >Login</Button>)
                
                }
                
                <Button variant="outline" type="button" onClick={signInWithGoogle}>
                  Signup with Google
                </Button>
                <FieldDescription className="text-center">
                  Already hav an account? <a href="/login">Login</a>
                </FieldDescription>
              </Field>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
