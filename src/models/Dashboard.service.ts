import CourseModel from "../schema/Course.model";
import MemberModel from "../schema/Member.model";
import EnrollmentModel from "../schema/Enrollment.model";
import EnrollmentService from "./Enrollment.service";
import { MemberType } from "../libs/enums/member.enum";
import { EnrollmentStatus } from "../libs/enums/enrollment.enum";
import { CourseStatus } from "../libs/enums/course.enum";
import { DashboardData, StatusCounts } from "../libs/types/dashboard";

class DashboardService {
  private readonly courseModel;
  private readonly memberModel;
  private readonly enrollmentModel;
  private readonly enrollmentService;

  constructor() {
    this.courseModel = CourseModel;
    this.memberModel = MemberModel;
    this.enrollmentModel = EnrollmentModel;
    this.enrollmentService = new EnrollmentService();
  }

  public async getDashboardData(): Promise<DashboardData> {
    const [courses, students, enrollments, revenue, topCourses, recent] =
      await Promise.all([
        this.courseModel
          .aggregate([{ $group: { _id: "$courseStatus", count: { $sum: 1 } } }])
          .exec(),
        this.memberModel
          .aggregate([
            { $match: { memberType: MemberType.USER } },
            { $group: { _id: "$memberStatus", count: { $sum: 1 } } },
          ])
          .exec(),
        this.enrollmentService.countByStatus(),
        this.enrollmentModel
          .aggregate([
            {
              $match: {
                enrollmentStatus: {
                  $in: [EnrollmentStatus.PROCESS, EnrollmentStatus.FINISH],
                },
              },
            },
            { $group: { _id: null, total: { $sum: "$enrollmentTotal" } } },
          ])
          .exec(),
        this.courseModel
          .find({ courseStatus: { $ne: CourseStatus.DELETE } })
          .sort({ courseViews: -1 })
          .limit(5)
          .lean()
          .exec(),
        this.enrollmentService.getAllEnrollments(1, 5),
      ]);

    return {
      courseCounts: this.toCounts(courses),
      studentCounts: this.toCounts(students),
      enrollmentCounts: enrollments,
      revenue: revenue[0]?.total ?? 0,
      topCourses: topCourses as unknown as DashboardData["topCourses"],
      recentEnrollments: recent,
    };
  }

  private toCounts(groups: { _id: string; count: number }[]): StatusCounts {
    return Object.fromEntries(groups.map((g) => [g._id, g.count]));
  }
}

export default DashboardService;
