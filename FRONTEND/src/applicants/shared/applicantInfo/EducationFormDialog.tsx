import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { useState } from "react";
import { Minus, PlusCircleIcon, Trash, X } from "lucide-react";
import ComboBoxLicense from "../ComboBox/ComboBoxLicense";
import ComboBoxCertificate from "../ComboBox/ComboBoxCertificate";

type Props = {
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile

  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

interface EducAttainment {
  id: number;
  degree: string;
  course: string;
  major: string;
  universityName: string;
  yearStart: string;
  yearEnd: string;
}

interface License {
  id: number;
  name: string;
}

interface Certificate {
  id: number;
  name: string;
}

const EducationFormDialog = ({
  onNextPage,
  onPrevPage,
  actionType,
  onCancelProfileUpdate,
  onSaveProfile,
}: Props) => {
  const [addedPhdDegree, setAddedPhdDegree] = useState<EducAttainment[]>([]);

  const [addedMastersDegree, setAddedMastersDegree] = useState<
    EducAttainment[]
  >([]);

  const [addedBachelorDegree, setAddedBachelorDegree] = useState<
    EducAttainment[]
  >([]);

  const [addedLicense, setAddedLicense] = useState<License[]>([]);

  const [addedCertificates, setAddedCertificates] = useState<Certificate[]>([]);

  const removePhdDegree = (id: number) => {
    setAddedPhdDegree((prevList) =>
      prevList.filter((degree) => degree.id !== id)
    );
  };

  const removeMasterDegree = (id: number) => {
    setAddedMastersDegree((prevList) =>
      prevList.filter((degree) => degree.id !== id)
    );
  };

  const removeBachelorDegree = (id: number) => {
    setAddedBachelorDegree((prevList) =>
      prevList.filter((degree) => degree.id !== id)
    );
  };

  const removeLicense = (id: number) => {
    setAddedLicense((prevList) =>
      prevList.filter((license) => license.id !== id)
    );
  };

  const removeCertificate = (id: number) => {
    setAddedCertificates((prevList) =>
      prevList.filter((certificate) => certificate.id !== id)
    );
  };

  const [selectedAttainment, setSelectedAttainment] = useState("");
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Education and Licenses
        </DialogTitle>
      </div>
      <ScrollArea className="h-[calc(100vh-270px)] mt-4 pr-6 pb-6">
        <form className="px-2">
          <div className="mb-8">
            <div className="mb-4">
              {/* <CardDescription className="text-lg font-semibold">
                Highest Educational Attainment
              </CardDescription> */}

              <div className="flex flex-col gap-2 w-[50%]">
                <Label className="text-muted-foreground ">
                  Highest Educational Attainment
                </Label>
                <Select
                  value={selectedAttainment}
                  onValueChange={(val) => setSelectedAttainment(val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select your attainment..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Degree</SelectLabel>
                      <SelectItem value="phd">PHD</SelectItem>
                      <SelectItem value="master">Master</SelectItem>
                      <SelectItem value="bachelor">Bachelor</SelectItem>
                      <SelectItem value="vocational">Vocational</SelectItem>
                      <SelectItem value="associate">Associate</SelectItem>
                      <SelectItem value="senior-high">
                        Senior High School
                      </SelectItem>
                      <SelectItem value="junior-high">
                        Junior High School
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator className="my-4" />

            {selectedAttainment === "phd" ? (
              <>
                {" "}
                {/* Phd Degree */}
                <div className="mb-6">
                  <Label className="text-muted-foreground font-semibold text-lg ">
                    PhD
                  </Label>

                  <Card className="mt-3">
                    <CardContent className="pt-6 ">
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-muted-foreground">
                            Program/Discipline
                          </Label>
                          <Input
                            type="text"
                            placeholder="(e.g) Doctor of Philosophy in Computer Science, etc."
                          />
                        </div>
                        <div>
                          <Label className="text-muted-foreground">
                            Specialization/Focus Area (Optional)
                          </Label>
                          <Input
                            type="text"
                            placeholder="(e.g) Machine Learning, Artificial Intelligence, etc."
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-muted-foreground">
                            University Name
                          </Label>
                          <Input
                            type="text"
                            placeholder="Enter your University Name"
                          />
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Status
                          </Label>
                          <Select>
                            <SelectTrigger className="">
                              <SelectValue placeholder="Select Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectItem value="japanese">
                                  Completed
                                </SelectItem>
                                <SelectItem value="123">Incomplete</SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 mb-3 gap-3">
                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date From
                          </Label>
                          <Input type="date" placeholder="Date From" />
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date Until
                          </Label>
                          <Input type="date" placeholder="Date Until" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                {/* Added Phd Degree */}
                {addedPhdDegree.length != 0 ? (
                  <>
                    {addedPhdDegree.map((degree, index) => {
                      return (
                        <Card className="my-5">
                          <CardContent className="pt-6 relative">
                            <div
                              className="cursor-pointer p-2 rounded hover:bg-secondary text-secondary-foreground absolute top-2 right-2"
                              onClick={() => {
                                removePhdDegree(degree.id);
                              }}
                            >
                              <X size={12} />
                            </div>
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-muted-foreground">
                                  Program/Discipline
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="(e.g) Doctor of Philosophy in Computer Science, etc."
                                />
                              </div>
                              <div>
                                <Label className="text-muted-foreground">
                                  Specialization/Focus Area (Optional)
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="(e.g) Machine Learning, Artificial Intelligence, etc."
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-muted-foreground">
                                  University Name
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="Enter your University Name"
                                />
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Status
                                </Label>
                                <Select>
                                  <SelectTrigger className="">
                                    <SelectValue placeholder="Select Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      <SelectItem value="japanese">
                                        Completed
                                      </SelectItem>
                                      <SelectItem value="123">
                                        Incomplete
                                      </SelectItem>
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mb-3 gap-3">
                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date From
                                </Label>
                                <Input type="date" placeholder="Date From" />
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date Until
                                </Label>
                                <Input type="date" placeholder="Date Until" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </>
                ) : (
                  <div></div>
                )}
                {/* Add More button for master's degree */}
                <div className="flex justify-end mb-6">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      const nextIndex =
                        addedPhdDegree.length > 0
                          ? addedPhdDegree[addedPhdDegree.length - 1].id + 1
                          : 1;
                      const newEducAttainment = {
                        index: nextIndex,
                        id: nextIndex,
                        degree: "",
                        course: "",
                        major: "",
                        universityName: "",
                        yearStart: "",
                        yearEnd: "",
                      };
                      setAddedPhdDegree([...addedPhdDegree, newEducAttainment]);
                    }}
                  >
                    <PlusCircleIcon className="text-muted-foreground" />
                    Add more
                  </Button>
                </div>
                <Separator className="my-4" />
              </>
            ) : null}

            {selectedAttainment.includes("phd") ||
            selectedAttainment.includes("master") ? (
              <>
                {/* Master's Degree */}
                <div className="mb-6">
                  <Label className="text-muted-foreground font-semibold text-lg ">
                    Master's Degree
                  </Label>

                  <Card className="mt-3">
                    <CardContent className="pt-6 ">
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-muted-foreground">
                            Course
                          </Label>
                          <Input
                            type="text"
                            placeholder="(e.g) Master of Business Administration (MBA)"
                          />
                        </div>
                        <div>
                          <Label className="text-muted-foreground">
                            Major in (Optional or applicable only for some
                            courses)
                          </Label>
                          <Input
                            type="text"
                            placeholder="(e.g) Finance, Data Science, etc"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-muted-foreground">
                            University Name
                          </Label>
                          <Input
                            type="text"
                            placeholder="Enter your University Name"
                          />
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Status
                          </Label>
                          <Select>
                            <SelectTrigger className="">
                              <SelectValue placeholder="Select Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectItem value="japanese">
                                  Completed
                                </SelectItem>
                                <SelectItem value="123">Incomplete</SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 mb-3 gap-3">
                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date From
                          </Label>
                          <Input type="date" placeholder="Date From" />
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date Until
                          </Label>
                          <Input type="date" placeholder="Date Until" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-3"></div>
                    </CardContent>
                  </Card>
                </div>
                {/* Added Master's Degree */}
                {addedMastersDegree.length != 0 ? (
                  <>
                    {addedMastersDegree.map((addedEducAttainment, index) => {
                      return (
                        <Card className="my-5">
                          <CardContent className="pt-6 relative">
                            <div
                              className="cursor-pointer p-2 rounded hover:bg-secondary text-secondary-foreground absolute top-2 right-2"
                              onClick={() => {
                                removeMasterDegree(addedEducAttainment.id);
                              }}
                            >
                              <X size={12} />
                            </div>
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-muted-foreground">
                                  Course
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="(e.g) Master of Business Administration (MBA)"
                                />
                              </div>
                              <div>
                                <Label className="text-muted-foreground">
                                  Major in (Optional or applicable only for some
                                  courses)
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="(e.g) Finance, Data Science, etc"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-muted-foreground">
                                  University Name
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="Enter your University Name"
                                />
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Status
                                </Label>
                                <Select>
                                  <SelectTrigger className="">
                                    <SelectValue placeholder="Select Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      <SelectItem value="japanese">
                                        Completed
                                      </SelectItem>
                                      <SelectItem value="123">
                                        Incomplete
                                      </SelectItem>
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mb-3 gap-3">
                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date From
                                </Label>
                                <Input type="date" placeholder="Date From" />
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date Until
                                </Label>
                                <Input type="date" placeholder="Date Until" />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3"></div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </>
                ) : (
                  <div></div>
                )}

                {/* Add More button for master's degree */}
                <div className="flex justify-end mb-6">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      const nextIndex =
                        addedMastersDegree.length > 0
                          ? addedMastersDegree[addedMastersDegree.length - 1]
                              .id + 1
                          : 1;
                      const newEducAttainment = {
                        index: nextIndex,
                        id: nextIndex,
                        degree: "",
                        course: "",
                        major: "",
                        universityName: "",
                        yearStart: "",
                        yearEnd: "",
                      };
                      setAddedMastersDegree([
                        ...addedMastersDegree,
                        newEducAttainment,
                      ]);
                    }}
                  >
                    <PlusCircleIcon className="text-muted-foreground" />
                    Add more
                  </Button>
                </div>

                <Separator className="my-4" />
              </>
            ) : null}

            {selectedAttainment.includes("phd") ||
            selectedAttainment.includes("master") ||
            selectedAttainment.includes("bachelor") ? (
              <>
                <div className="mb-6">
                  <Label className="text-muted-foreground font-semibold text-lg ">
                    Bachelor's Degree
                  </Label>

                  <Card className="mt-3">
                    <CardContent className="pt-6 ">
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-muted-foreground">
                            Course
                          </Label>
                          <Input
                            type="text"
                            placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                          />
                        </div>
                        <div>
                          <Label className="text-muted-foreground">
                            Major in
                          </Label>
                          <Input
                            type="text"
                            placeholder="(e.g) Game Development, Information Security, etc."
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
                          <Label className="text-muted-foreground">
                            University Name
                          </Label>
                          <Input
                            type="text"
                            placeholder="Enter your University Name"
                          />
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Status
                          </Label>
                          <Select>
                            <SelectTrigger className="">
                              <SelectValue placeholder="Select Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectItem value="japanese">
                                  Completed
                                </SelectItem>
                                <SelectItem value="123">Incomplete</SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 mb-3 gap-3">
                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date From
                          </Label>
                          <Input type="date" placeholder="Date From" />
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date Until
                          </Label>
                          <Input type="date" placeholder="Date Until" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {addedBachelorDegree.length != 0 ? (
                  <>
                    {addedBachelorDegree.map((degree, index) => {
                      return (
                        <Card className="mb-6">
                          <CardContent className="pt-6 relative">
                            <div
                              className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                              onClick={() => {
                                removeBachelorDegree(degree.id);
                              }}
                            >
                              <X size={12} />
                            </div>
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-muted-foreground">
                                  Course
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                />
                              </div>
                              <div>
                                <Label className="text-muted-foreground">
                                  Major in
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="(e.g) Game Development, Information Security, etc."
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-muted-foreground">
                                  University Name
                                </Label>
                                <Input
                                  type="text"
                                  placeholder="Enter your University Name"
                                />
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Status
                                </Label>
                                <Select>
                                  <SelectTrigger className="">
                                    <SelectValue placeholder="Select Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      <SelectItem value="japanese">
                                        Completed
                                      </SelectItem>
                                      <SelectItem value="123">
                                        Incomplete
                                      </SelectItem>
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mb-3 gap-3">
                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date From
                                </Label>
                                <Input type="date" placeholder="Date From" />
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date Until
                                </Label>
                                <Input type="date" placeholder="Date Until" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </>
                ) : (
                  <div></div>
                )}

                <div className="flex justify-end mb-6">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      const nextIndex =
                        addedBachelorDegree.length > 0
                          ? addedBachelorDegree[addedBachelorDegree.length - 1]
                              .id + 1
                          : 1;
                      const newEducAttainment = {
                        index: nextIndex,
                        id: nextIndex,
                        degree: "",
                        course: "",
                        major: "",
                        universityName: "",
                        yearStart: "",
                        yearEnd: "",
                      };
                      setAddedBachelorDegree([
                        ...addedBachelorDegree,
                        newEducAttainment,
                      ]);
                    }}
                  >
                    <PlusCircleIcon className="text-muted-foreground" />
                    Add more
                  </Button>
                </div>

                <Separator className="my-4" />
              </>
            ) : null}

            <div className="mb-6">
              <Label className="text-muted-foreground font-semibold text-lg ">
                Senior High School
              </Label>

              <Card className="mt-3">
                <CardContent className="pt-6 ">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <Label className="text-muted-foreground">
                        University Name:{" "}
                      </Label>
                      <Input
                        type="text"
                        placeholder="Enter your University Name"
                      />
                    </div>

                    <div>
                      <Label className="text-muted-foreground mb-2">
                        Status
                      </Label>
                      <Select>
                        <SelectTrigger className="">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="japanese">Completed</SelectItem>
                            <SelectItem value="123">Incomplete</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* <div>
                    <Label className="text-muted-foreground">Level: </Label>
                    <Select>
                      <SelectTrigger className="">
                        <SelectValue placeholder="Please select the level completed..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Level</SelectLabel>
                          <SelectItem value="japanese">1st Year</SelectItem>
                          <SelectItem value="123">2nd Year</SelectItem>
                          <SelectItem value="34">3rd Year</SelectItem>
                          <SelectItem value="34">4th Year</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div> */}
                  </div>

                  {/* <div className="grid grid-cols-2 gap-3 mb-3"></div> */}

                  <div className="grid grid-cols-2 mb-6 gap-3">
                    <div>
                      <Label className="text-muted-foreground mb-2">
                        Date From
                      </Label>
                      <Input type="date" placeholder="Date From" />
                    </div>

                    <div>
                      <Label className="text-muted-foreground mb-2">
                        Date Until
                      </Label>
                      <Input type="date" placeholder="Date Until" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-4" />

            <div className="mb-6">
              <Label className="text-muted-foreground font-semibold text-lg ">
                Junior High School
              </Label>

              <Card className="mt-3">
                <CardContent className="pt-6 ">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <Label className="text-muted-foreground">
                        University Name:{" "}
                      </Label>
                      <Input type="text" placeholder="Enter Major" />
                    </div>

                    <div>
                      <Label className="text-muted-foreground">Level: </Label>
                      <Select>
                        <SelectTrigger className="">
                          <SelectValue placeholder="Please Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Level</SelectLabel>
                            <SelectItem value="japanese">1st Year</SelectItem>
                            <SelectItem value="123">2nd Year</SelectItem>
                            <SelectItem value="34">3rd Year</SelectItem>
                            <SelectItem value="34">4th Year</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <Label className="text-muted-foreground mb-2">
                        Status
                      </Label>
                      <Select>
                        <SelectTrigger className="">
                          <SelectValue placeholder="Select Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="japanese">Completed</SelectItem>
                            <SelectItem value="123">Incomplete</SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 mb-6 gap-3">
                    <div>
                      <Label className="text-muted-foreground mb-2">
                        Date From
                      </Label>
                      <Input type="date" placeholder="Date From" />
                    </div>

                    <div>
                      <Label className="text-muted-foreground mb-2">
                        Date Until
                      </Label>
                      <Input type="date" placeholder="Date Until" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-2 gap-3 items-end mb-4 relative">
              <div className="flex flex-col">
                <div className="mb-2">
                  <Label className="text-muted-foreground font-semibold text-lg">
                    Licenses
                  </Label>
                </div>
                <ComboBoxLicense defaultValue={null} />
              </div>

              <div className="flex flex-col gap-1 items-start">
                <Label>If Others, specify: </Label>
                <input
                  type="text"
                  className="focus:outline-none block px-1 py-1 border-solid border-input w-full border-b-2"
                />
              </div>
            </div>

            {addedLicense.length != 0 ? (
              addedLicense.map((license, index) => {
                return (
                  <div className="grid grid-cols-2 gap-3 items-end mb-4 relative">
                    <div
                      onClick={() => removeLicense(license.id)}
                      className="absolute top-0 right-0 p-2 rounded hover:bg-secondary hover:text-secondary-foreground"
                    >
                      <X className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <div className="mb-2">
                        <Label className="text-muted-foreground font-semibold text-lg">
                          Licenses
                        </Label>
                      </div>
                      <ComboBoxLicense defaultValue={null} />
                    </div>

                    <div className="flex flex-col gap-1 items-start">
                      <Label>If Others, specify: </Label>
                      <input
                        type="text"
                        className="focus:outline-none block px-1 py-1 border-solid border-input w-full border-b-2"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div></div>
            )}

            <div className="flex justify-end mb-6">
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  const nextIndex =
                    addedLicense.length > 0
                      ? addedLicense[addedLicense.length - 1].id + 1
                      : 1;
                  const newAddedLicense = {
                    id: nextIndex,
                    name: "test",
                  };
                  setAddedLicense([...addedLicense, newAddedLicense]);
                }}
              >
                <PlusCircleIcon className="text-muted-foreground" />
                Add more
              </Button>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-2 gap-3 items-end mb-4 relative">
              <div className="flex flex-col">
                <div className="mb-2">
                  <Label className="text-muted-foreground font-semibold text-lg">
                    Certificates
                  </Label>
                </div>
                <ComboBoxCertificate defaultValue={null} />
              </div>

              <div className="flex flex-col gap-1 items-start">
                <Label>If Others, specify: </Label>
                <input
                  type="text"
                  className="focus:outline-none block px-1 py-1 border-solid border-input w-full border-b-2"
                />
              </div>
            </div>

            {addedCertificates.length != 0 ? (
              addedCertificates.map((certificate, index) => {
                return (
                  <div
                    className="grid grid-cols-2 gap-3 items-end mb-4 relative"
                    key={index}
                  >
                    <div
                      onClick={() => removeCertificate(certificate.id)}
                      className="absolute top-0 right-0 p-2 rounded hover:bg-secondary border-input hover:text-secondary-foreground"
                    >
                      <X className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <div className="mb-2">
                        <Label className="text-muted-foreground font-semibold text-lg">
                          Certificate
                        </Label>
                      </div>
                      <ComboBoxCertificate defaultValue={null} />
                    </div>

                    <div className="flex flex-col gap-1 items-start">
                      <Label>If Others, specify: </Label>
                      <input
                        type="text"
                        className="focus:outline-none block px-1 py-1 border-solid border-input w-full border-b-2"
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div></div>
            )}

            <div className="flex justify-end mb-6">
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  const nextIndex =
                    addedCertificates.length > 0
                      ? addedCertificates[addedCertificates.length - 1].id + 1
                      : 1;
                  const newAddedCertificate = {
                    id: nextIndex,
                    name: "test",
                  };
                  setAddedCertificates([
                    ...addedCertificates,
                    newAddedCertificate,
                  ]);
                }}
              >
                <PlusCircleIcon className="text-muted-foreground" />
                Add more
              </Button>
            </div>

            {/* <div className="flex justify-end items-center mt-8">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
            {actionType === "afterRegistration" ? (
              <div className="flex justify-between items-center gap-3 mt-8">
                <Button variant="outline" onClick={() => onPrevPage()}>
                  Previous
                </Button>
                <Button onClick={() => onNextPage()}>Next</Button>
              </div>
            ) : (
              <div className="flex justify-end items-center gap-2 mt-8">
                {/* This will be changed in to cancel */}
                <Button
                  variant="outline"
                  onClick={() => onCancelProfileUpdate()}
                >
                  Cancel
                </Button>
                <Button onClick={() => onSaveProfile()}>Save</Button>
              </div>
            )}
            {/* End of form */}
          </div>
        </form>
      </ScrollArea>
    </>
  );
};

export default EducationFormDialog;
