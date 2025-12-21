"use client";

import { useState, useRef } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PlusCircle, Trash2, Camera, Loader } from "lucide-react";
import { format } from "date-fns";

import { foodLogData } from "@/lib/data";
import type { LoggedFood } from "@/lib/types";
import { identifyFoodAction } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const todayStr = format(new Date(), "yyyy-MM-dd");
const initialLog = foodLogData.filter((item) => item.date === todayStr);

const logSchema = z.object({
  name: z.string().min(1, "Food name is required."),
  quantity: z.string().min(1, "Quantity is required."),
  calories: z.coerce.number().min(0, "Calories must be a positive number."),
  protein: z.coerce.number().min(0, "Protein must be a positive number."),
  carbs: z.coerce.number().min(0, "Carbs must be a positive number."),
  fat: z.coerce.number().min(0, "Fat must be a positive number."),
  preparation: z.string().optional(),
});

type LogFormValues = z.infer<typeof logSchema>;

export function DailyLog() {
  const [log, setLog] = useState<LoggedFood[]>(initialLog);
  const [isIdentifying, setIsIdentifying] = useState(false);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<LogFormValues>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      name: "",
      quantity: "",
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      preparation: "",
    },
  });

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsIdentifying(true);
    form.reset();

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const dataUri = reader.result as string;
      const { data, error } = await identifyFoodAction(dataUri);

      if (error || !data) {
        toast({
          variant: "destructive",
          title: "Identification Failed",
          description: error || "We couldn't identify the food in the image.",
        });
      } else {
        form.setValue("name", data.name);
        form.setValue("calories", data.calories);
        form.setValue("protein", data.protein);
        form.setValue("carbs", data.carbs);
        form.setValue("fat", data.fat);
        form.setValue("quantity", "1 serving");
        toast({
          title: "Food Identified!",
          description: `We've filled in the details for ${data.name}. Please review and log.`,
        });
      }
      setIsIdentifying(false);
    };
     // Reset file input to allow re-uploading the same file
     if(fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit: SubmitHandler<LogFormValues> = (data) => {
    const newLogEntry: LoggedFood = {
      id: Date.now().toString(),
      date: todayStr,
      ...data,
      preparation: data.preparation || "N/A",
    };
    setLog((prev) => [...prev, newLogEntry]);
    form.reset();
    toast({
      title: "Food Logged",
      description: `${data.name} has been added to your daily log.`,
    });
  };

  const deleteItem = (id: string) => {
    setLog((prev) => prev.filter((item) => item.id !== id));
    toast({
      title: "Item Removed",
      description: "The food item has been removed from your log.",
      variant: "destructive",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daily Food Log</CardTitle>
        <CardDescription>
          Add the food you've eaten today. You can also upload a photo to automatically identify the food.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mb-6">
             <div className="mb-4">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handleImageUpload}
                disabled={isIdentifying}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isIdentifying}
              >
                {isIdentifying ? (
                  <Loader className="animate-spin" />
                ) : (
                  <Camera />
                )}
                {isIdentifying ? "Identifying Food..." : "Log with Photo"}
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Food Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Apple" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 1 medium" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="calories"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Calories</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="preparation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preparation</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Raw" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="protein"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Protein (g)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="carbs"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Carbs (g)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="fat"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fat (g)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full sm:w-auto" disabled={isIdentifying}>
              <PlusCircle />
              Add to Log
            </Button>
          </form>
        </Form>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Food</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Preparation</TableHead>
                <TableHead className="text-right">Calories</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {log.length > 0 ? (
                log.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{item.preparation}</TableCell>
                    <TableCell className="text-right">{item.calories}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No food logged for today.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
