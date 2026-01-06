'use client';

import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Save, Bot, Loader } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState, useActionState } from 'react';
import {
  useFirebase,
  useDoc,
  setDocumentNonBlocking,
  useMemoFirebase,
} from '@/firebase';
import { doc } from 'firebase/firestore';

import { generateAvatarAction } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

const profileSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  email: z.string().email('Invalid email address.'),
  age: z.coerce.number().min(1, 'Age is required.'),
  weight: z.coerce.number().min(1, 'Weight is required.'),
  height: z.coerce.number().min(1, 'Height is required.'),
  activityLevel: z.enum([
    'sedentary',
    'light',
    'moderate',
    'active',
    'very-active',
  ]),
  dietaryGoals: z.string().min(1, 'Dietary goals are required.'),
  healthRestrictions: z.string().optional(),
  dietaryPreferences: z.string().optional(),
  avatarUrl: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

function GenerateAvatarButton() {
  const { pending } = useActionState(generateAvatarAction, {
    avatarUrl: '',
    error: '',
  });

  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader className="animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Bot />
          Generate Avatar
        </>
      )}
    </Button>
  );
}

export default function ProfilePage() {
  const { toast } = useToast();
  const { firestore, user } = useFirebase();
  const [avatarActionState, avatarFormAction, isAvatarPending] = useActionState(
    generateAvatarAction,
    { avatarUrl: '', error: '' }
  );

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userProfile, isLoading } = useDoc<UserProfile>(userProfileRef);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      age: 0,
      weight: 0,
      height: 0,
      activityLevel: 'moderate',
      dietaryGoals: '',
      healthRestrictions: '',
      dietaryPreferences: '',
      avatarUrl:
        'https://images.unsplash.com/photo-1531123414780-f74242c2b052?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxMHx8cGVyc29uJTIwcG9ydHJhaXR8ZW58MHx8fHwxNzY2MTc2MjgxfDA&ixlib=rb-4.1.0&q=80&w=1080',
    },
  });

  useEffect(() => {
    if (userProfile) {
      form.reset(userProfile);
    }
    if (user?.email && !form.getValues('email')) {
      form.setValue('email', user.email);
    }
    if (user?.displayName && !form.getValues('name')) {
      form.setValue('name', user.displayName);
    }
  }, [userProfile, user, form]);

  useEffect(() => {
    if (avatarActionState.avatarUrl) {
      form.setValue('avatarUrl', avatarActionState.avatarUrl);
      toast({
        title: 'Avatar Generated!',
        description: 'Your new avatar has been set.',
      });
    } else if (avatarActionState.error) {
      toast({
        variant: 'destructive',
        title: 'Avatar Generation Failed',
        description: avatarActionState.error,
      });
    }
  }, [avatarActionState, form, toast]);

  const onSubmit: SubmitHandler<ProfileFormValues> = (data) => {
    if (!userProfileRef || !user) return;

    setDocumentNonBlocking(userProfileRef, { ...data, id: user.uid }, { merge: true });

    toast({
      title: 'Profile Saved',
      description: 'Your profile information has been successfully updated.',
    });
  };

  if (isLoading) {
    return <Skeleton className="h-[500px] w-full" />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">User Profile</h1>
        <p className="text-muted-foreground">
          Manage your personal information, dietary goals, and preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>
            This information helps in personalizing your nutrition plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-8 flex items-center gap-6">
            <Image
              src={form.watch('avatarUrl')!}
              alt="Profile Avatar"
              width={100}
              height={100}
              className="rounded-full object-cover"
              unoptimized // Required for data URIs from Genkit
            />
            <form action={avatarFormAction}>
              <Button type="submit" disabled={isAvatarPending}>
                {isAvatarPending ? (
                  <>
                    <Loader className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Bot />
                    Generate New Avatar
                  </>
                )}
              </Button>
            </form>
          </div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Name" {...field} />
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
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="your.email@example.com"
                          {...field}
                          readOnly
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight (kg)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Height (cm)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="activityLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Activity Level</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your activity level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sedentary">
                            Sedentary (little to no exercise)
                          </SelectItem>
                          <SelectItem value="light">
                            Lightly Active (light exercise/sports 1-3
                            days/week)
                          </SelectItem>
                          <SelectItem value="moderate">
                            Moderately Active (moderate exercise/sports 3-5
                            days/week)
                          </SelectItem>
                          <SelectItem value="active">
                            Very Active (hard exercise/sports 6-7 days a week)
                          </SelectItem>
                          <SelectItem value="very-active">
                            Extra Active (very hard exercise & physical job)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="dietaryGoals"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dietary Goals</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Lose 5kg, increase muscle mass"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="healthRestrictions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Health Restrictions</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Lactose intolerant, gluten-free"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dietaryPreferences"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dietary Preferences</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., Vegetarian, prefer low-carb meals"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button type="submit">
                <Save />
                Save Changes
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
